"""Studio Shorts · social publishing for the local bridge: YouTube Shorts, Instagram Reels and TikTok.

Accounts are connected with each platform's official API. Credentials and tokens stay on this Mac in
~/.studio-shorts/social.json (readable by this user only); the browser only ever sees names and status.
Every /social endpoint answers only the app's own page (same origin), so other websites cannot post.
"""
import base64
import hashlib
import html
import json
import re
import os
import secrets
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

HOME = os.path.join(os.path.expanduser("~"), ".studio-shorts")
CFG = os.path.join(HOME, "social.json")
STAGE = os.path.join(HOME, "stage")
LOCK = threading.Lock()
JOBS = {}
STATES = {}  # oauth state -> platform

YT_SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
# extra channels (e.g. the podcast channel) also get force-ssl, needed for captions and title translations
YT_SCOPES_FULL = YT_SCOPES + " https://www.googleapis.com/auth/youtube.force-ssl"
PROF_RE = re.compile(r"^[a-z0-9_-]{1,32}$")


def yt_key(prof):
    return "youtube@" + prof if prof else "youtube"
TT_SCOPES = "user.info.basic,video.publish,video.upload"
IG = "https://graph.instagram.com"
IGV = IG + "/v23.0"
TT = "https://open.tiktokapis.com"


def _ctx():
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


def load():
    try:
        with open(CFG) as f:
            return json.load(f)
    except Exception:
        return {}


def save(d):
    os.makedirs(HOME, exist_ok=True)
    tmp = CFG + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, indent=1)
    os.chmod(tmp, 0o600)
    os.replace(tmp, CFG)


def http(method, url, data=None, headers=None, timeout=180):
    """Returns (status, headers, body bytes); HTTP errors are returned, not raised."""
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=_ctx()) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers or {}), e.read()


def jhttp(method, url, obj=None, headers=None, form=None, timeout=180):
    h = dict(headers or {})
    data = None
    if form is not None:
        data = urllib.parse.urlencode(form).encode()
        h["Content-Type"] = "application/x-www-form-urlencoded"
    elif obj is not None:
        data = json.dumps(obj).encode()
        h["Content-Type"] = "application/json; charset=UTF-8"
    st, hd, body = http(method, url, data, h, timeout)
    try:
        js = json.loads(body.decode("utf-8") or "{}")
    except Exception:
        js = {"raw": body[:300].decode("utf-8", "replace")}
    return st, hd, js


def err_text(js):
    if not isinstance(js, dict):
        return str(js)[:200]
    e = js.get("error")
    if isinstance(e, dict):
        return e.get("message") or e.get("error_user_msg") or e.get("code") or json.dumps(e)[:200]
    return js.get("error_description") or e or js.get("message") or json.dumps(js)[:200]


# ---------------------------------------------------------------- tokens
def yt_token(c, prof=""):
    key = yt_key(prof)
    y = c.get(key) or {}
    base = c.get("youtube") or {}
    if y.get("access_token") and y.get("exp", 0) > time.time() + 60:
        return y["access_token"]
    if not y.get("refresh_token"):
        raise RuntimeError("YouTube belum terhubung.")
    st, _, js = jhttp("POST", "https://oauth2.googleapis.com/token", form={
        "client_id": base.get("client_id", ""), "client_secret": base.get("client_secret", ""),
        "refresh_token": y["refresh_token"], "grant_type": "refresh_token"})
    if st != 200:
        raise RuntimeError("Sesi YouTube kedaluwarsa, hubungkan ulang: " + err_text(js))
    y["access_token"] = js["access_token"]
    y["exp"] = time.time() + int(js.get("expires_in", 3600))
    c[key] = y
    save(c)
    return y["access_token"]


def tt_token(c):
    t = c.get("tiktok") or {}
    if t.get("access_token") and t.get("exp", 0) > time.time() + 60:
        return t["access_token"]
    if not t.get("refresh_token"):
        raise RuntimeError("TikTok belum terhubung.")
    st, _, js = jhttp("POST", TT + "/v2/oauth/token/", form={
        "client_key": t.get("client_key", ""), "client_secret": t.get("client_secret", ""),
        "grant_type": "refresh_token", "refresh_token": t["refresh_token"]})
    if st != 200 or "access_token" not in js:
        raise RuntimeError("Sesi TikTok kedaluwarsa, hubungkan ulang: " + err_text(js))
    t.update(access_token=js["access_token"], refresh_token=js.get("refresh_token", t["refresh_token"]),
             exp=time.time() + int(js.get("expires_in", 86400)))
    c["tiktok"] = t
    save(c)
    return t["access_token"]


def ig_check(c):
    """Verify the Instagram token, refresh it when it is a long-lived one, and store the account id and name."""
    g = c.get("instagram") or {}
    tok = g.get("token", "")
    if not tok:
        raise RuntimeError("Token Instagram kosong.")
    st, _, js = jhttp("GET", IG + "/me?" + urllib.parse.urlencode({"fields": "user_id,username,account_type", "access_token": tok}))
    if st != 200:
        raise RuntimeError("Token Instagram ditolak: " + err_text(js))
    g["user_id"] = str(js.get("user_id") or js.get("id") or "")
    g["username"] = js.get("username", "")
    g["account_type"] = js.get("account_type", "")
    if time.time() - g.get("refreshed", 0) > 7 * 86400:
        st2, _, js2 = jhttp("GET", IG + "/refresh_access_token?" + urllib.parse.urlencode({"grant_type": "ig_refresh_token", "access_token": tok}))
        if st2 == 200 and js2.get("access_token"):
            g["token"] = js2["access_token"]
            g["refreshed"] = time.time()
    c["instagram"] = g
    save(c)
    return g


# ---------------------------------------------------------------- jobs
def job_new(platform):
    jid = uuid.uuid4().hex[:12]
    with LOCK:
        JOBS[jid] = {"id": jid, "platform": platform, "state": "running", "progress": 0, "msg": "Menyiapkan…", "url": "", "error": ""}
    return jid


def job_set(jid, **kw):
    with LOCK:
        if jid in JOBS:
            JOBS[jid].update(kw)


def staged(fid):
    if not fid:
        return None
    p = os.path.join(STAGE, os.path.basename(fid))
    return p if os.path.isfile(p) else None


def g_reason(js):
    e = (js or {}).get("error")
    if isinstance(e, dict):
        rs = [x.get("reason", "") for x in (e.get("errors") or []) if isinstance(x, dict)]
        return ",".join(r for r in rs if r) or str(e.get("status") or "")
    return str(e or "")


def yt_captions(jid, tok, vid, caps):
    """Upload SRT tracks; retries while YouTube is still registering the video. Returns (done, failed, note)."""
    done, failed, note = [], [], ""
    for cap in caps[:6]:
        cpath = staged(cap.get("file"))
        cl = cap.get("lang") or ""
        if not cpath or not re.match(r"^[a-z]{2}(-[A-Z]{2})?$", cl):
            continue
        with open(cpath, "rb") as f:
            srt = f.read()
        if not srt.strip():
            continue
        metaj = json.dumps({"snippet": {"videoId": vid, "language": cl, "name": cap.get("name") or cl, "isDraft": False}}).encode()
        s5, js5 = 0, {}
        for wait in (0, 8, 20, 40):
            if wait:
                job_set(jid, msg="Menunggu YouTube memproses video sebelum memasang subtitle %s…" % cl)
                time.sleep(wait)
            job_set(jid, progress=97, msg="Memasang subtitle %s…" % cl)
            bnd = "studioshorts" + secrets.token_hex(8)
            mp = (b"--" + bnd.encode() + b"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + metaj +
                  b"\r\n--" + bnd.encode() + b"\r\nContent-Type: application/octet-stream\r\n\r\n" + srt + b"\r\n--" + bnd.encode() + b"--\r\n")
            s5, _, b5 = http("POST", "https://www.googleapis.com/upload/youtube/v3/captions?part=snippet&uploadType=multipart", mp,
                             {"Authorization": "Bearer " + tok, "Content-Type": "multipart/related; boundary=" + bnd})
            try:
                js5 = json.loads(b5.decode("utf-8", "replace") or "{}")
            except Exception:
                js5 = {"error": b5[:200].decode("utf-8", "replace")}
            if s5 in (200, 201):
                break
            rs = g_reason(js5)
            # still processing / not yet visible to the captions API, or a transient server error: try again
            if not (s5 in (404, 409, 500, 502, 503) or "videoNotFound" in rs or "backendError" in rs):
                break
        if s5 in (200, 201) or "captionExists" in g_reason(js5):
            done.append(cl)
            continue
        failed.append({"lang": cl, "name": cap.get("name") or cl})
        rs = g_reason(js5)
        if s5 in (401, 403) and re.search(r"insufficient|SCOPE", rs + json.dumps(js5)[:400], re.I):
            why = "izin subtitle belum diberikan; tekan Hubungkan channel sekali lagi lalu centang semua izin"
        elif "captionExists" in rs:
            why = "subtitle bahasa ini sudah ada di video"
        elif s5 == 403:
            why = "YouTube menolak (%s): %s" % (rs or s5, err_text(js5))
        else:
            why = "%s: %s" % (s5, err_text(js5))
        note += " Subtitle %s belum terpasang (%s)." % (cl, why)
    if done:
        note += " Subtitle: %s." % ", ".join(done)
    if failed:
        note += " Pakai tombol Pasang subtitle lagi untuk mencoba ulang tanpa mengunggah video lagi."
    return done, failed, note


def run_youtube(jid, meta):
    c = load()
    path = staged(meta.get("file"))
    size = os.path.getsize(path)
    prof = meta.get("profile") or ""
    if prof and not PROF_RE.match(prof):
        raise RuntimeError("Profil channel tidak dikenal.")
    tok = yt_token(c, prof)
    want_h = (meta.get("expect_handle") or "").lstrip("@").lower()
    if want_h:
        job_set(jid, msg="Memeriksa channel tujuan…")
        sc, _, jc = jhttp("GET", "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", headers={"Authorization": "Bearer " + tok})
        it = (jc.get("items") or [{}])[0].get("snippet") or {}
        got_h = (it.get("customUrl") or "").lstrip("@").lower()
        if got_h != want_h:
            raise RuntimeError("Akun yang terhubung adalah %s (%s), bukan @%s. Hubungkan ulang dan pilih channel @%s di layar login Google."
                               % (it.get("title", "?"), it.get("customUrl", "-"), want_h, want_h))
    lang = meta.get("lang") or "id"
    body = {"snippet": {"title": meta.get("title", "")[:100], "description": meta.get("description", "")[:5000],
                        "tags": [t for t in meta.get("tags", []) if t][:30], "categoryId": str(meta.get("category") or "27"),
                        "defaultLanguage": lang, "defaultAudioLanguage": meta.get("audio_lang") or lang},
            "status": {"privacyStatus": meta.get("privacy") or "public", "selfDeclaredMadeForKids": bool(meta.get("kids")),
                       "containsSyntheticMedia": bool(meta.get("ai", True))}}
    pub_at = meta.get("publish_at") or ""
    if pub_at and re.match(r"^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?Z$", pub_at):
        body["status"]["privacyStatus"] = "private"
        body["status"]["publishAt"] = pub_at
    else:
        pub_at = ""
    parts = "snippet,status"
    locs = {k: {"title": (v.get("title") or "")[:100], "description": (v.get("description") or "")[:5000]}
            for k, v in (meta.get("localizations") or {}).items() if re.match(r"^[a-z]{2}(-[A-Z]{2})?$", k or "") and k != lang and v.get("title")}
    if locs:
        body["localizations"] = locs
        parts += ",localizations"
    st, hd, js = jhttp("POST", "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=" + parts, obj=body,
                       headers={"Authorization": "Bearer " + tok, "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
    loc = hd.get("Location") or hd.get("location")
    if st != 200 or not loc:
        raise RuntimeError("YouTube menolak unggahan: " + err_text(js))
    chunk = 8 * 1024 * 1024
    vid = ""
    with open(path, "rb") as f:
        off = 0
        while off < size:
            f.seek(off)
            part = f.read(chunk)
            end = off + len(part) - 1
            s2, h2, b2 = http("PUT", loc, part, {"Authorization": "Bearer " + tok, "Content-Length": str(len(part)),
                                                 "Content-Range": "bytes %d-%d/%d" % (off, end, size)}, timeout=600)
            if s2 in (200, 201):
                vid = json.loads(b2.decode() or "{}").get("id", "")
                break
            if s2 != 308:
                raise RuntimeError("Unggahan YouTube terputus (%s): %s" % (s2, b2[:200].decode("utf-8", "replace")))
            rng = h2.get("Range") or h2.get("range") or ""
            off = int(rng.split("-")[-1]) + 1 if rng else end + 1
            job_set(jid, progress=round(off / size * 90), msg="Mengunggah ke YouTube… %d%%" % round(off / size * 100))
    if not vid:
        raise RuntimeError("YouTube tidak mengembalikan ID video.")
    note = ""
    thumb = staged(meta.get("thumb"))
    if thumb:
        job_set(jid, progress=95, msg="Memasang thumbnail…")
        with open(thumb, "rb") as f:
            data = f.read()
        s3, _, b3 = http("POST", "https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=" + vid, data,
                         {"Authorization": "Bearer " + tok, "Content-Type": "image/jpeg"})
        if s3 != 200:
            note = " Thumbnail belum terpasang: verifikasi nomor HP channel di youtube.com/verify agar thumbnail kustom aktif."
    done_caps, fail_caps, cap_note = yt_captions(jid, tok, vid, meta.get("captions") or [])
    note += cap_note
    if locs:
        note += " Judul dan deskripsi juga tersedia dalam: %s." % ", ".join(sorted(locs))
    pl = meta.get("playlist") or ""
    if pl and re.match(r"^[A-Za-z0-9_-]{10,64}$", pl):
        job_set(jid, progress=98, msg="Menambahkan ke playlist…")
        s6, _, js6 = jhttp("POST", "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet",
                           obj={"snippet": {"playlistId": pl, "resourceId": {"kind": "youtube#video", "videoId": vid}}},
                           headers={"Authorization": "Bearer " + tok})
        note += " Masuk playlist." if s6 in (200, 201) else " Belum masuk playlist (%s): %s." % (s6, err_text(js6))
    if pub_at:
        note += " Dijadwalkan tayang %s (UTC)." % pub_at.replace("T", " ")[:16]
    want = body["status"]["privacyStatus"]
    got = want
    s4, _, js4 = jhttp("GET", "https://www.googleapis.com/youtube/v3/videos?part=status&id=" + vid, headers={"Authorization": "Bearer " + tok})
    items = js4.get("items") or []
    if s4 == 200 and items:
        got = (items[0].get("status") or {}).get("privacyStatus", want)
    if got != want and got == "private" and not pub_at:
        note = (" YouTube menguncinya Pribadi karena project Google kamu belum lolos audit YouTube API;"
                " ajukan audit lewat support.google.com/youtube/contact/yt_api_form." + note)
    name = {"public": "publik", "unlisted": "tidak publik", "private": "pribadi"}.get(got, got)
    job_set(jid, video_id=vid, caps_failed=fail_caps)
    job_set(jid, state="done", progress=100, url=("https://youtu.be/" if meta.get("form") == "video" else "https://youtube.com/shorts/") + vid, msg="Terunggah ke YouTube (%s).%s" % (name, note))


def run_instagram(jid, meta):
    c = load()
    g = ig_check(c)
    tok, uid = g["token"], g["user_id"]
    path = staged(meta.get("file"))
    size = os.path.getsize(path)
    params = {"media_type": "REELS", "upload_type": "resumable", "caption": meta.get("caption", "")[:2200],
              "share_to_feed": "true" if meta.get("feed", True) else "false", "access_token": tok}
    if meta.get("thumb_offset") is not None:
        params["thumb_offset"] = str(int(meta["thumb_offset"]))
    st, _, js = jhttp("POST", "%s/%s/media" % (IGV, uid), form=params)
    cid, uri = js.get("id"), js.get("uri")
    if st != 200 or not cid:
        raise RuntimeError("Instagram menolak unggahan: " + err_text(js))
    uri = uri or "https://rupload.facebook.com/ig-api-upload/v23.0/%s" % cid
    job_set(jid, progress=10, msg="Mengunggah ke Instagram…")
    with open(path, "rb") as f:
        data = f.read()
    s2, _, b2 = http("POST", uri, data, {"Authorization": "OAuth " + tok, "offset": "0", "file_size": str(size)}, timeout=900)
    if s2 != 200:
        raise RuntimeError("Unggahan Instagram gagal (%s): %s" % (s2, b2[:200].decode("utf-8", "replace")))
    for i in range(90):
        job_set(jid, progress=min(90, 40 + i), msg="Instagram memproses video…")
        s3, _, js3 = jhttp("GET", "%s/%s?%s" % (IGV, cid, urllib.parse.urlencode({"fields": "status_code,status", "access_token": tok})))
        code = js3.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError("Instagram gagal memproses video: " + str(js3.get("status") or code))
        time.sleep(5)
    else:
        raise RuntimeError("Instagram terlalu lama memproses video. Coba lagi nanti.")
    s4, _, js4 = jhttp("POST", "%s/%s/media_publish" % (IGV, uid), form={"creation_id": cid, "access_token": tok})
    mid = js4.get("id")
    if s4 != 200 or not mid:
        raise RuntimeError("Instagram gagal menerbitkan: " + err_text(js4))
    s5, _, js5 = jhttp("GET", "%s/%s?%s" % (IGV, mid, urllib.parse.urlencode({"fields": "permalink", "access_token": tok})))
    job_set(jid, state="done", progress=100, url=js5.get("permalink", "https://instagram.com/" + g.get("username", "")), msg="Terbit di Instagram Reels.")


def run_tiktok(jid, meta):
    c = load()
    tok = tt_token(c)
    path = staged(meta.get("file"))
    size = os.path.getsize(path)
    auth = {"Authorization": "Bearer " + tok}
    if size <= 64 * 1024 * 1024:
        chunk, total = size, 1
    else:
        chunk = 10 * 1024 * 1024
        total = size // chunk
    src = {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": chunk, "total_chunk_count": total}
    mode = meta.get("mode") or "direct"
    if mode == "draft":
        st, _, js = jhttp("POST", TT + "/v2/post/publish/inbox/video/init/", obj={"source_info": src}, headers=auth)
    else:
        s0, _, ci = jhttp("POST", TT + "/v2/post/publish/creator_info/query/", obj={}, headers=auth)
        opts = ((ci.get("data") or {}).get("privacy_level_options")) or ["SELF_ONLY"]
        want = meta.get("privacy") or "PUBLIC_TO_EVERYONE"
        priv = want if want in opts else ("SELF_ONLY" if "SELF_ONLY" in opts else opts[0])
        info = {"title": meta.get("caption", "")[:2200], "privacy_level": priv, "disable_comment": False, "disable_duet": False,
                "disable_stitch": False, "video_cover_timestamp_ms": int(meta.get("thumb_offset") or 1000), "is_aigc": bool(meta.get("ai", True))}
        st, _, js = jhttp("POST", TT + "/v2/post/publish/video/init/", obj={"post_info": info, "source_info": src}, headers=auth)
        if st != 200 and priv != "SELF_ONLY" and "unaudited" in json.dumps(js).lower():
            # an app TikTok has not audited yet may only post privately
            priv = info["privacy_level"] = "SELF_ONLY"
            st, _, js = jhttp("POST", TT + "/v2/post/publish/video/init/", obj={"post_info": info, "source_info": src}, headers=auth)
        meta["_priv"] = priv
    d = js.get("data") or {}
    if st != 200 or not d.get("upload_url"):
        raise RuntimeError("TikTok menolak unggahan: " + err_text(js))
    pid, url = d.get("publish_id"), d["upload_url"]
    with open(path, "rb") as f:
        for i in range(total):
            a = i * chunk
            b = size - 1 if i == total - 1 else a + chunk - 1
            f.seek(a)
            part = f.read(b - a + 1)
            s2, _, b2 = http("PUT", url, part, {"Content-Type": "video/mp4", "Content-Length": str(len(part)),
                                                "Content-Range": "bytes %d-%d/%d" % (a, b, size)}, timeout=600)
            if s2 not in (200, 201, 206):
                raise RuntimeError("Unggahan TikTok gagal (%s): %s" % (s2, b2[:200].decode("utf-8", "replace")))
            job_set(jid, progress=round((i + 1) / total * 70), msg="Mengunggah ke TikTok…")
    for i in range(80):
        s3, _, js3 = jhttp("POST", TT + "/v2/post/publish/status/fetch/", obj={"publish_id": pid}, headers=auth)
        stt = (js3.get("data") or {}).get("status", "")
        if stt in ("PUBLISH_COMPLETE", "SEND_TO_USER_INBOX"):
            break
        if stt == "FAILED":
            raise RuntimeError("TikTok gagal: " + str((js3.get("data") or {}).get("fail_reason", "")))
        job_set(jid, progress=min(95, 72 + i), msg="TikTok memproses video…")
        time.sleep(4)
    priv = meta.get("_priv", "")
    if mode == "draft":
        msg = "Terkirim ke kotak masuk TikTok. Buka aplikasi TikTok untuk menerbitkannya."
    elif priv == "SELF_ONLY":
        msg = "Terunggah ke TikTok sebagai Hanya saya. Aplikasi TikTok developer yang belum diaudit hanya boleh mengunggah privat; ubah ke publik di aplikasi TikTok."
    else:
        msg = "Terbit di TikTok."
    name = (c.get("tiktok") or {}).get("username", "")
    job_set(jid, state="done", progress=100, url="https://www.tiktok.com/@" + name if name else "https://www.tiktok.com/", msg=msg)


RUN = {"youtube": run_youtube, "instagram": run_instagram, "tiktok": run_tiktok}


def run_yt_captions(jid, meta):
    prof = meta.get("profile") or ""
    if prof and not PROF_RE.match(prof):
        raise RuntimeError("Profil channel tidak dikenal.")
    vid = meta.get("video_id") or ""
    if not re.match(r"^[A-Za-z0-9_-]{6,20}$", vid):
        raise RuntimeError("ID video tidak dikenal.")
    tok = yt_token(load(), prof)
    done, failed, note = yt_captions(jid, tok, vid, meta.get("captions") or [])
    job_set(jid, video_id=vid, caps_failed=failed)
    if not done and failed:
        raise RuntimeError(note.strip())
    job_set(jid, state="done", progress=100, url="https://youtu.be/" + vid, msg=(note.strip() or "Tidak ada subtitle untuk dipasang."))


def yt_check(prof):
    """Really uses the saved token (refresh + channels.list), so a dead token shows up before an upload."""
    c = load()
    key = yt_key(prof)
    y = c.get(key) or {}
    if not y.get("refresh_token"):
        return {"ok": False, "connected": False, "error": "Belum terhubung."}
    try:
        tok = yt_token(c, prof)
    except RuntimeError as e:
        return {"ok": False, "connected": True, "error": str(e)}
    st, _, js = jhttp("GET", "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", headers={"Authorization": "Bearer " + tok})
    if st != 200:
        return {"ok": False, "connected": True, "error": "YouTube menolak (%s): %s" % (st, err_text(js))}
    it = (js.get("items") or [{}])[0]
    sn = it.get("snippet") or {}
    c = load()
    y = c.get(key) or y
    if sn:
        y.update(name=sn.get("title", y.get("name", "")), handle=sn.get("customUrl", y.get("handle", "")), channel_id=it.get("id", y.get("channel_id", "")))
        c[key] = y
        save(c)
    return {"ok": bool(sn), "connected": True, "name": y.get("name", ""), "handle": y.get("handle", ""),
            "captions": "force-ssl" in (y.get("scopes") or ""), "error": "" if sn else "Akun Google ini belum punya channel YouTube."}


def _cap_worker(jid, meta):
    try:
        run_yt_captions(jid, meta)
    except Exception as e:
        job_set(jid, state="error", error=str(e)[:600], msg=str(e)[:600])


def worker(jid, platform, meta):
    try:
        RUN[platform](jid, meta)
    except Exception as e:
        job_set(jid, state="error", error=str(e)[:600], msg=str(e)[:600])


# ---------------------------------------------------------------- http handler
def page(title, text):
    return ("<!doctype html><meta charset=utf-8><title>%s</title><body style=\"font:16px system-ui;padding:40px;max-width:560px\">"
            "<h2>%s</h2><p>%s</p><script>setTimeout(()=>window.close(),2500)</script>" % (html.escape(title), html.escape(title), html.escape(text)))


def handle(h, path):
    port = h.server.server_address[1]
    own = {"http://127.0.0.1:%d" % port, "http://localhost:%d" % port}
    origin = h.headers.get("Origin")
    route, _, qs = path.partition("?")
    q = dict(urllib.parse.parse_qsl(qs))
    redirect = lambda p: "http://127.0.0.1:%d/oauth/%s" % (port, p)

    def out(code, obj):
        data = json.dumps(obj).encode()
        h.send_response(code)
        if origin in own:
            h.send_header("Access-Control-Allow-Origin", origin)
        h.send_header("Content-Type", "application/json")
        h.send_header("Content-Length", str(len(data)))
        h.send_header("Cache-Control", "no-store")
        h.end_headers()
        h.wfile.write(data)

    def html_out(code, text):
        data = text.encode()
        h.send_response(code)
        h.send_header("Content-Type", "text/html; charset=utf-8")
        h.send_header("Content-Length", str(len(data)))
        h.end_headers()
        h.wfile.write(data)

    def go(url):
        h.send_response(302)
        h.send_header("Location", url)
        h.send_header("Content-Length", "0")
        h.end_headers()

    # OAuth callbacks and starts are top-level navigations; everything else must come from the app's own page
    if route.startswith("/oauth/"):
        plat = route.split("/")[2]
        if q.get("state") not in STATES or STATES.get(q.get("state")).split("|")[0] != plat:
            return html_out(400, page("Gagal", "Sesi login tidak dikenali. Ulangi dari Studio Shorts."))
        prof = (STATES.pop(q["state"], "") + "|").split("|")[1]
        if q.get("error"):
            return html_out(400, page("Dibatalkan", q.get("error_description") or q["error"]))
        c = load()
        try:
            if plat == "youtube":
                base = c.get("youtube") or {}
                y = c.get(yt_key(prof)) or {} if prof else base
                st, _, js = jhttp("POST", "https://oauth2.googleapis.com/token", form={
                    "code": q.get("code", ""), "client_id": base.get("client_id", ""), "client_secret": base.get("client_secret", ""),
                    "redirect_uri": redirect("youtube"), "grant_type": "authorization_code"})
                if st != 200:
                    raise RuntimeError(err_text(js))
                y.update(access_token=js["access_token"], exp=time.time() + int(js.get("expires_in", 3600)))
                if js.get("refresh_token"):
                    y["refresh_token"] = js["refresh_token"]
                s2, _, ch = jhttp("GET", "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", headers={"Authorization": "Bearer " + y["access_token"]})
                items = ch.get("items") or []
                y["name"] = items[0]["snippet"]["title"] if items else "(channel belum ada)"
                y["handle"] = items[0]["snippet"].get("customUrl", "") if items else ""
                y["channel_id"] = items[0].get("id", "") if items else ""
                y["scopes"] = js.get("scope", "")
                c[yt_key(prof)] = y
            else:
                t = c.get("tiktok") or {}
                form = {"client_key": t.get("client_key", ""), "client_secret": t.get("client_secret", ""), "code": q.get("code", ""),
                        "grant_type": "authorization_code", "redirect_uri": t.get("redirect") or redirect("tiktok")}
                if t.get("verifier"):
                    form["code_verifier"] = t.pop("verifier")
                st, _, js = jhttp("POST", TT + "/v2/oauth/token/", form=form)
                if st != 200 or "access_token" not in js:
                    raise RuntimeError(err_text(js))
                t.update(access_token=js["access_token"], refresh_token=js.get("refresh_token", ""), open_id=js.get("open_id", ""),
                         exp=time.time() + int(js.get("expires_in", 86400)))
                s2, _, u = jhttp("GET", TT + "/v2/user/info/?fields=display_name,username", headers={"Authorization": "Bearer " + t["access_token"]})
                uu = (u.get("data") or {}).get("user") or {}
                t["name"] = uu.get("display_name", "")
                t["username"] = uu.get("username", "")
                c["tiktok"] = t
            save(c)
            return html_out(200, page("Terhubung", "Akun sudah terhubung ke Studio Shorts. Tab ini menutup sendiri."))
        except Exception as e:
            return html_out(400, page("Gagal menghubungkan", str(e)))

    if (origin is not None and origin not in own) or h.headers.get("Sec-Fetch-Site") in ("cross-site", "same-site"):
        return out(403, {"detail": "Ditolak: hanya halaman Studio Shorts di komputer ini yang boleh memakai fitur ini."})

    if route == "/social/youtube/auth" or route == "/social/tiktok/auth":
        plat = route.split("/")[2]
        c = load()
        state = secrets.token_urlsafe(16)
        prof = (q.get("profile") or "").lower()
        if prof and not PROF_RE.match(prof):
            return html_out(400, page("Gagal", "Nama profil channel tidak valid."))
        STATES[state] = plat + "|" + prof
        if plat == "youtube":
            y = c.get("youtube") or {}
            if not y.get("client_id"):
                return html_out(400, page("Belum diatur", "Isi Client ID dan Client Secret YouTube dulu di Studio Shorts."))
            return go("https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
                "client_id": y["client_id"], "redirect_uri": redirect("youtube"), "response_type": "code", "scope": YT_SCOPES_FULL if prof else YT_SCOPES,
                "access_type": "offline", "prompt": "select_account consent", "include_granted_scopes": "true", "state": state}))
        t = c.get("tiktok") or {}
        if not t.get("client_key"):
            return html_out(400, page("Belum diatur", "Isi Client Key dan Client Secret TikTok dulu di Studio Shorts."))
        params = {"client_key": t["client_key"], "scope": TT_SCOPES, "response_type": "code",
                  "redirect_uri": t.get("redirect") or redirect("tiktok"), "state": state}
        if t.get("pkce", True):
            ver = secrets.token_urlsafe(48)
            t["verifier"] = ver
            params["code_challenge"] = hashlib.sha256(ver.encode()).hexdigest()
            params["code_challenge_method"] = "S256"
            c["tiktok"] = t
            save(c)
        return go("https://www.tiktok.com/v2/auth/authorize/?" + urllib.parse.urlencode(params))

    if route == "/social/status":
        c = load()
        y, g, t = c.get("youtube") or {}, c.get("instagram") or {}, c.get("tiktok") or {}
        return out(200, {
            "youtube": {"configured": bool(y.get("client_id")), "connected": bool(y.get("refresh_token")), "name": y.get("name", ""), "redirect": redirect("youtube")},
            "youtube_profiles": {k.split("@", 1)[1]: {"connected": bool(v.get("refresh_token")), "name": v.get("name", ""), "handle": v.get("handle", ""),
                                                     "captions": "force-ssl" in (v.get("scopes") or "")}
                                 for k, v in c.items() if k.startswith("youtube@") and isinstance(v, dict)},
            "instagram": {"configured": bool(g.get("token")), "connected": bool(g.get("user_id")), "name": g.get("username", "")},
            "tiktok": {"configured": bool(t.get("client_key")), "connected": bool(t.get("refresh_token")), "name": t.get("name") or t.get("username", ""),
                       "redirect": t.get("redirect") or redirect("tiktok"), "pkce": bool(t.get("pkce", True))}})

    n = int(h.headers.get("Content-Length") or 0)
    if route == "/social/stage" and h.command == "POST":
        os.makedirs(STAGE, exist_ok=True)
        for f in os.listdir(STAGE):  # keep the folder small: drop files older than two days
            p = os.path.join(STAGE, f)
            if time.time() - os.path.getmtime(p) > 2 * 86400:
                try:
                    os.remove(p)
                except OSError:
                    pass
        ext = {"image/jpeg": ".jpg", "image/png": ".png", "application/x-subrip": ".srt"}.get(h.headers.get("Content-Type", "").split(";")[0], ".mp4")
        fid = uuid.uuid4().hex + ext
        left = n
        with open(os.path.join(STAGE, fid), "wb") as f:
            while left > 0:
                b = h.rfile.read(min(1 << 20, left))
                if not b:
                    break
                f.write(b)
                left -= len(b)
        return out(200, {"file": fid, "size": n})

    body = h.rfile.read(n) if n else b"{}"
    try:
        req = json.loads(body.decode() or "{}")
    except ValueError:
        req = {}

    if route == "/social/config" and h.command == "POST":
        plat = req.get("platform")
        if plat not in ("youtube", "instagram", "tiktok"):
            return out(400, {"detail": "Platform tidak dikenal."})
        c = load()
        cur = c.get(plat) or {}
        for k in ("client_id", "client_secret", "token", "client_key", "redirect", "pkce"):
            if k in req and req[k] not in (None, ""):
                cur[k] = req[k].strip() if isinstance(req[k], str) else req[k]
        if plat == "instagram":
            cur.pop("user_id", None)
        c[plat] = cur
        save(c)
        if plat == "instagram":
            try:
                g = ig_check(c)
                return out(200, {"ok": True, "name": g.get("username", ""), "type": g.get("account_type", "")})
            except Exception as e:
                return out(400, {"detail": str(e)})
        return out(200, {"ok": True})

    if route == "/social/disconnect" and h.command == "POST":
        c = load()
        pl = req.get("platform", "")
        if pl in ("youtube", "instagram", "tiktok") or (pl.startswith("youtube@") and PROF_RE.match(pl.split("@", 1)[1])):
            c.pop(pl, None)
            save(c)
        return out(200, {"ok": True})

    if route == "/social/publish" and h.command == "POST":
        plat = req.get("platform")
        if plat not in RUN:
            return out(400, {"detail": "Platform tidak dikenal."})
        if not staged(req.get("file")):
            return out(400, {"detail": "File video belum terkirim ke bridge."})
        jid = job_new(plat)
        threading.Thread(target=worker, args=(jid, plat, req), daemon=True).start()
        return out(200, {"job": jid})

    if route == "/social/youtube/check":
        prof = q.get("profile", "")
        if prof and not PROF_RE.match(prof):
            return out(400, {"detail": "Profil channel tidak dikenal."})
        return out(200, yt_check(prof))

    if route == "/social/youtube/captions" and h.command == "POST":
        jid = job_new("youtube")
        threading.Thread(target=lambda: _cap_worker(jid, req), daemon=True).start()
        return out(200, {"job": jid})

    if route == "/social/job":
        with LOCK:
            j = dict(JOBS.get(q.get("id", ""), {}))
        return out(200 if j else 404, j or {"detail": "Tidak ada."})

    return out(404, {"detail": "Tidak dikenal."})
