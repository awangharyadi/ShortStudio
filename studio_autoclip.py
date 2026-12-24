"""Studio Shorts · bridge to AutoClip (github.com/zhouxiaoka/autoclip), running on this computer.

The AutoClip desktop app listens on a random local port and writes it to backend.port in its data folder;
the Docker version listens on 8000. Requests from the Studio Shorts page go to /autoclip/... and are
forwarded to AutoClip's own API, so the page never needs AutoClip to allow its origin.
"""
import glob
import json
import os
import urllib.error
import urllib.request

PORT = {"p": 0}
PASS_REQ = ("Content-Type", "Range", "Accept")
PASS_RESP = ("Content-Type", "Content-Length", "Content-Range", "Accept-Ranges", "Content-Disposition", "Cache-Control")


def candidates():
    seen = []
    env = os.environ.get("AUTOCLIP_PORT")
    if env and env.isdigit():
        seen.append(int(env))
    home = os.path.expanduser("~")
    roots = [os.path.join(home, "Library", "Application Support", "AutoClip"), os.path.join(home, ".autoclip"),
             os.path.join(home, "AppData", "Roaming", "AutoClip")]
    files = []
    for r in roots:
        files += glob.glob(os.path.join(r, "backend.port")) + glob.glob(os.path.join(r, "*", "backend.port")) + glob.glob(os.path.join(r, "*", "*", "backend.port"))
    files.sort(key=lambda f: os.path.getmtime(f), reverse=True)
    for f in files:
        try:
            p = int(open(f).read().strip())
            if p not in seen:
                seen.append(p)
        except (OSError, ValueError):
            pass
    for p in (8000, 8001):
        if p not in seen:
            seen.append(p)
    return seen


def alive(port):
    for path in ("/api/v1/health/", "/api/health"):
        try:
            with urllib.request.urlopen("http://127.0.0.1:%d%s" % (port, path), timeout=1.5) as r:
                body = r.read(4000)
                if r.status == 200:
                    try:
                        j = json.loads(body.decode("utf-8") or "{}")
                    except ValueError:
                        j = {}
                    return j if isinstance(j, dict) else {"ok": True}
        except (urllib.error.URLError, OSError, ValueError):
            continue
    return None


def find(force=False):
    if PORT["p"] and not force and alive(PORT["p"]) is not None:
        return PORT["p"], None
    for p in candidates():
        info = alive(p)
        if info is not None:
            PORT["p"] = p
            return p, info
    PORT["p"] = 0
    return 0, None


def handle(h, path):
    port_self = h.server.server_address[1]
    own = {"http://127.0.0.1:%d" % port_self, "http://localhost:%d" % port_self}
    origin = h.headers.get("Origin")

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

    if (origin is not None and origin not in own) or h.headers.get("Sec-Fetch-Site") in ("cross-site", "same-site"):
        return out(403, {"detail": "Ditolak: hanya halaman Studio Shorts di komputer ini yang boleh memakai AutoClip."})

    rest = path[len("/autoclip"):]
    if rest.startswith("/engine/"):
        return engine(h, rest, out, origin, own)
    if rest.startswith("/status"):
        p, info = find(force=True)
        return out(200, {"running": bool(p), "port": p, "info": info or {}})
    if not rest.startswith("/api/"):
        return out(404, {"detail": "Tidak dikenal."})

    p, _ = find()
    if not p:
        return out(503, {"detail": "AutoClip belum jalan. Buka aplikasi AutoClip dulu."})
    n = int(h.headers.get("Content-Length") or 0)

    def body():
        left = n
        while left > 0:
            b = h.rfile.read(min(1 << 20, left))
            if not b:
                break
            left -= len(b)
            yield b

    hdr = {k: h.headers[k] for k in PASS_REQ if h.headers.get(k)}
    if n:
        hdr["Content-Length"] = str(n)
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (p, rest), data=body() if n else None, headers=hdr, method=h.command)
    try:
        resp = urllib.request.urlopen(req, timeout=900)
        code = resp.status
    except urllib.error.HTTPError as e:
        resp, code = e, e.code
    except (urllib.error.URLError, OSError) as e:
        PORT["p"] = 0
        return out(502, {"detail": "AutoClip tidak menjawab: %s" % e})
    h.send_response(code)
    for k in PASS_RESP:
        v = resp.headers.get(k)
        if v:
            h.send_header(k, v)
    if origin in own:
        h.send_header("Access-Control-Allow-Origin", origin)
    if not resp.headers.get("Content-Length"):
        h.send_header("Connection", "close")
        h.close_connection = True
    h.end_headers()
    while True:
        b = resp.read(1 << 16)
        if not b:
            break
        try:
            h.wfile.write(b)
        except (BrokenPipeError, ConnectionResetError):
            break


# ======================================================================================
# Built-in engine: AutoClip's own command-line pipeline (pip package "autoclip-mcp"),
# installed once into ~/.studio-shorts/autoclip and run headless. No AutoClip app needed.
# ======================================================================================
import re
import shutil
import subprocess
import sys
import threading
import time
import uuid

ENG = os.path.join(os.path.expanduser("~"), ".studio-shorts", "autoclip")
VENV = os.path.join(ENG, "venv")
DATA = os.path.join(ENG, "data")
INBOX = os.path.join(ENG, "inbox")
CFGF = os.path.join(ENG, "config.json")
LOCK = threading.Lock()
INSTALL = {"state": "idle", "log": [], "error": ""}
JOBS = {}
UUID_RE = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")
PROG_RE = re.compile(r"\[\s*(\d+)%\]")
PROVIDERS = ("ollama", "deepseek", "gemini", "openai", "lmstudio", "dashscope")



# AutoClip prints its errors in Chinese; turn the usual ones into plain Indonesian advice
FAIL_HINTS = [
    (("无法连接模型服务", "Connection refused", "connect error", "ConnectError"),
     "AutoClip tidak bisa menghubungi model AI. Untuk Ollama, pastikan aplikasi Ollama sedang berjalan; untuk AI online, periksa internet dan alamat API di Pengaturan AutoClip."),
    (("401", "Unauthorized", "密钥", "api key", "API key", "鉴权", "认证"),
     "API key untuk AutoClip ditolak. Periksa key di Pengaturan clipper › AI, lalu simpan ulang Pengaturan AutoClip."),
    (("402", "余额", "Insufficient Balance", "insufficient"),
     "Saldo AI yang dipakai AutoClip habis. Isi saldo, atau pilih Ollama di Pengaturan AutoClip."),
    (("429", "限流", "rate limit", "Rate limit", "频率"),
     "AI yang dipakai AutoClip sedang membatasi permintaan. Tunggu sebentar lalu jalankan lagi."),
    (("模型不存在", "model not found", "not found", "404"),
     "Model AI yang dipilih tidak ditemukan. Pilih model lain di Pengaturan AutoClip."),
    (("超时", "timeout", "Timeout", "timed out"),
     "AI terlalu lama menjawab. Coba lagi, atau pakai model yang lebih ringan."),
    (("字幕", "subtitle", "转录", "whisper", "Whisper"),
     "Transkrip video gagal dibuat. Buat transkrip dulu di Clipper, atau unggah file SRT."),
    (("ffmpeg", "FFmpeg", "ffprobe"),
     "FFmpeg bermasalah saat memotong video. Tekan Periksa mesin di Pengaturan AutoClip."),
]


def explain_fail(tail, rc, prov=""):
    text = "\n".join(tail)
    for keys, msg in FAIL_HINTS:
        if any(k in text for k in keys):
            return "AutoClip gagal. " + msg
    last = next((t for t in reversed(tail) if t.strip()), "")
    return "AutoClip gagal (kode %s). Catatan terakhir: %s" % (rc, last[:200] or "-")


def vbin(name):
    for d in ("bin", "Scripts"):
        for ext in ("", ".exe"):
            p = os.path.join(VENV, d, name + ext)
            if os.path.isfile(p):
                return p
    return None


def cfg_load():
    try:
        with open(CFGF) as f:
            return json.load(f)
    except Exception:
        return {}


def cfg_save(c):
    os.makedirs(ENG, exist_ok=True)
    tmp = CFGF + ".tmp"
    with open(tmp, "w") as f:
        json.dump(c, f, indent=1)
    os.chmod(tmp, 0o600)
    os.replace(tmp, CFGF)


def _tool_dir(name):
    c = cfg_load()
    for d in [c.get(name + "_dir"), os.path.dirname(shutil.which(name) or ""), "/opt/homebrew/bin", "/usr/local/bin", "/usr/bin"]:
        if d and os.path.isfile(os.path.join(d, name)):
            return d
    return None


def ffmpeg_dir():
    """Folders holding ffmpeg and ffprobe (may differ), or None when either is missing."""
    a, b = _tool_dir("ffmpeg"), _tool_dir("ffprobe")
    return [d for d in dict.fromkeys([a, b])] if a and b else None


def env():
    e = dict(os.environ)
    e["AUTOCLIP_DATA_DIR"] = DATA
    e["PYTHONIOENCODING"] = "utf-8"
    path = [os.path.dirname(vbin("autoclip") or VENV)]
    path += ffmpeg_dir() or []
    e["PATH"] = os.pathsep.join(path + [e.get("PATH", "")])
    c = cfg_load()
    if c.get("api_key"):
        e["AUTOCLIP_API_KEY"] = c["api_key"]
    e.pop("AUTOCLIP_PORT", None)
    return e


def version():
    b = vbin("autoclip")
    if not b:
        return ""
    try:
        r = subprocess.run([b, "--version"], capture_output=True, text=True, timeout=60, env=env())
        return (r.stdout or r.stderr).strip().split()[-1]
    except Exception:
        return ""


def ilog(line):
    with LOCK:
        INSTALL["log"] = (INSTALL["log"] + [line.rstrip()[:300]])[-60:]


def run_logged(cmd, timeout=3600):
    ilog("$ " + " ".join(os.path.basename(x) if i == 0 else x for i, x in enumerate(cmd)))
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace")
    t0 = time.time()
    for line in p.stdout:
        if line.strip():
            ilog(line)
        if time.time() - t0 > timeout:
            p.kill()
            raise RuntimeError("Waktu habis saat memasang.")
    if p.wait() != 0:
        raise RuntimeError("Perintah gagal (kode %s). Lihat catatan di bawah." % p.returncode)


def find_uv():
    for c in [shutil.which("uv"), os.path.expanduser("~/.local/bin/uv"), os.path.expanduser("~/.cargo/bin/uv"), "/opt/homebrew/bin/uv", "/usr/local/bin/uv"]:
        if c and os.path.isfile(c):
            return [c]
    try:
        subprocess.run([sys.executable, "-m", "uv", "--version"], capture_output=True, check=True, timeout=60)
        return [sys.executable, "-m", "uv"]
    except Exception:
        return None


def install_worker():
    try:
        os.makedirs(ENG, exist_ok=True)
        uv = find_uv()
        if not uv:
            ilog("Memasang uv (pengelola Python)…")
            run_logged([sys.executable, "-m", "pip", "install", "--quiet", "uv"])
            uv = find_uv()
            if not uv:
                raise RuntimeError("uv tidak bisa dipasang.")
        if not vbin("python"):
            ilog("Menyiapkan Python 3.12 khusus AutoClip…")
            run_logged(uv + ["venv", "--python", "3.12", VENV])
        pkgs = ["autoclip-mcp", "faster-whisper==1.2.1"]
        if not ffmpeg_dir():
            pkgs.append("static-ffmpeg")
        ilog("Mengunduh AutoClip dan Whisper (sekali saja, beberapa menit)…")
        run_logged(uv + ["pip", "install", "--python", vbin("python"), "--upgrade"] + pkgs)
        if not ffmpeg_dir():
            sp = vbin("static_ffmpeg_paths")
            if sp:
                ilog("Mengunduh FFmpeg…")
                r = subprocess.run([sp], capture_output=True, text=True, timeout=900)
                c = cfg_load()
                for tool in ("ffmpeg", "ffprobe"):
                    m = re.search(r"([^\s'\"=]+[/\\]%s(?:\.exe)?)\b" % tool, r.stdout + r.stderr)
                    if m and os.path.isfile(m.group(1)):
                        c[tool + "_dir"] = os.path.dirname(m.group(1))
                cfg_save(c)
        if not vbin("autoclip"):
            raise RuntimeError("Perintah autoclip tidak ditemukan setelah dipasang.")
        if not ffmpeg_dir():
            raise RuntimeError("FFmpeg belum ada. Pasang lewat Homebrew: brew install ffmpeg")
        ilog("Selesai: AutoClip %s siap dipakai." % version())
        with LOCK:
            INSTALL.update(state="done", error="")
    except Exception as e:
        ilog("Gagal: %s" % e)
        with LOCK:
            INSTALL.update(state="error", error=str(e))


STAGE_ID = [(0, "Menyiapkan video"), (10, "Membuat transkrip"), (25, "Menganalisis isi"), (45, "Memilih momen terbaik"),
            (70, "Memotong klip"), (100, "Menyelesaikan")]


def stage_name(pc):
    name = STAGE_ID[0][1]
    for p, n in STAGE_ID:
        if pc >= p:
            name = n
    return name


def run_worker(jid, req):
    j = JOBS[jid]
    c = cfg_load()
    cmd = [vbin("autoclip"), "run", req["video"], "--name", req.get("name") or "Studio Shorts",
           "--category", req.get("category") or "knowledge"]
    if req.get("srt"):
        cmd += ["--srt", req["srt"]]
    if req.get("min_score") not in (None, ""):
        cmd += ["--min-score", str(float(req["min_score"]))]
    prov = c.get("provider") or "ollama"
    cmd += ["--provider", prov]
    if c.get("model"):
        cmd += ["--model", c["model"]]
    if c.get("base_url"):
        cmd += ["--base-url", c["base_url"]]
    tail = []
    try:
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace", env=env())
        j["pid"] = p.pid
        for line in p.stderr:
            line = re.sub(r"\x1b\[[0-9;]*m", "", line).rstrip()
            if not line:
                continue
            tail = (tail + [line])[-12:]
            if not j.get("project"):
                m = UUID_RE.search(line)
                if m:
                    j["project"] = m.group(0)
            m = PROG_RE.search(line)
            if m:
                pc = int(m.group(1))
                j.update(progress=max(j["progress"], pc), msg="%s · %d%%" % (stage_name(pc), pc))
            elif "Whisper" in line or "whisper" in line:
                j["msg"] = "Menyiapkan Whisper (pertama kali mengunduh model)…"
        rc = p.wait()
        if j.get("cancel"):
            raise RuntimeError("Dibatalkan.")
        if rc != 0 or not j.get("project"):
            raise RuntimeError(explain_fail(tail, rc, prov))
        r = subprocess.run([vbin("autoclip"), "show", j["project"], "--json"], capture_output=True, text=True, timeout=120, env=env())
        s = json.loads(r.stdout or "{}")
        clips = [{"i": i, "id": c_.get("id"), "title": c_.get("title") or c_.get("outline") or "Klip %d" % (i + 1),
                  "start": c_.get("start_time"), "end": c_.get("end_time"), "score": c_.get("score_100"), "reason": c_.get("reason"),
                  "file": c_.get("file")} for i, c_ in enumerate(s.get("clips") or []) if c_.get("file")]
        j.update(state="done", progress=100, clips=clips,
                 msg="Selesai: %d klip." % len(clips) if clips else "Selesai, tapi tidak ada momen yang lolos skor minimum. Turunkan skor minimum lalu coba lagi.")
    except Exception as e:
        j.update(state="error", msg=str(e)[:400])


def doctor():
    b = vbin("autoclip")
    if not b:
        return {}
    try:
        r = subprocess.run([b, "doctor", "--json"], capture_output=True, text=True, timeout=120, env=env())
        d = json.loads(r.stdout or "{}")
        return {"ffmpeg": bool((d.get("ffmpeg") or {}).get("ok")), "whisper": (d.get("whisper") or {}).get("status") or ""}
    except Exception:
        return {}


def send_file(h, path, origin, own):
    size = os.path.getsize(path)
    rng = h.headers.get("Range") or ""
    m = re.match(r"bytes=(\d*)-(\d*)", rng)
    a, b = 0, size - 1
    if m and (m.group(1) or m.group(2)):
        if m.group(1):
            a = int(m.group(1))
            b = int(m.group(2)) if m.group(2) else size - 1
        else:
            a = max(0, size - int(m.group(2)))
        b = min(b, size - 1)
        h.send_response(206)
        h.send_header("Content-Range", "bytes %d-%d/%d" % (a, b, size))
    else:
        h.send_response(200)
    h.send_header("Content-Type", "video/mp4")
    h.send_header("Accept-Ranges", "bytes")
    h.send_header("Content-Length", str(b - a + 1))
    if origin in own:
        h.send_header("Access-Control-Allow-Origin", origin)
    h.end_headers()
    if h.command == "HEAD":
        return
    with open(path, "rb") as f:
        f.seek(a)
        left = b - a + 1
        while left > 0:
            chunk = f.read(min(1 << 16, left))
            if not chunk:
                break
            try:
                h.wfile.write(chunk)
            except (BrokenPipeError, ConnectionResetError):
                break
            left -= len(chunk)


def engine(h, rest, out, origin, own):
    from urllib.parse import parse_qsl
    route, _, qs = rest.partition("?")
    q = dict(parse_qsl(qs))
    if route == "/engine/status":
        c = cfg_load()
        with LOCK:
            ins = dict(INSTALL)
        info = {"installed": bool(vbin("autoclip")), "version": version() if vbin("autoclip") else "", "ffmpeg": bool(ffmpeg_dir()),
                "install": ins, "provider": c.get("provider") or "ollama", "model": c.get("model") or "", "base_url": c.get("base_url") or "",
                "has_key": bool(c.get("api_key"))}
        if q.get("doctor") and info["installed"]:
            info["doctor"] = doctor()
        return out(200, info)
    if route == "/engine/install" and h.command == "POST":
        with LOCK:
            if INSTALL["state"] == "running":
                return out(200, {"ok": True, "running": True})
            INSTALL.update(state="running", log=[], error="")
        threading.Thread(target=install_worker, daemon=True).start()
        return out(200, {"ok": True})
    n = int(h.headers.get("Content-Length") or 0)
    if route == "/engine/stage" and h.command == "POST":
        os.makedirs(INBOX, exist_ok=True)
        for f in os.listdir(INBOX):
            p = os.path.join(INBOX, f)
            if time.time() - os.path.getmtime(p) > 3 * 86400:
                try:
                    os.remove(p)
                except OSError:
                    pass
        ext = re.sub(r"[^a-z0-9]", "", (q.get("ext") or "mp4").lower())[:5] or "mp4"
        fid = uuid.uuid4().hex + "." + ext
        left = n
        with open(os.path.join(INBOX, fid), "wb") as f:
            while left > 0:
                b = h.rfile.read(min(1 << 20, left))
                if not b:
                    break
                f.write(b)
                left -= len(b)
        return out(200, {"file": fid})
    if route == "/engine/file":
        j = JOBS.get(q.get("job", ""))
        try:
            c_ = (j or {}).get("clips", [])[int(q.get("i", "-1"))]
        except (ValueError, IndexError):
            c_ = None
        if not c_ or not os.path.isfile(c_.get("file") or ""):
            return out(404, {"detail": "Klip tidak ada."})
        return send_file(h, c_["file"], origin, own)
    body = h.rfile.read(n) if n else b"{}"
    try:
        req = json.loads(body.decode() or "{}")
    except ValueError:
        req = {}
    if route == "/engine/config" and h.command == "POST":
        c = cfg_load()
        if req.get("provider") in PROVIDERS:
            c["provider"] = req["provider"]
        for k in ("model", "base_url"):
            if k in req:
                c[k] = str(req[k] or "").strip()
        if req.get("api_key"):
            c["api_key"] = str(req["api_key"]).strip()
        if req.get("clear_key"):
            c.pop("api_key", None)
        cfg_save(c)
        return out(200, {"ok": True})
    if route == "/engine/run" and h.command == "POST":
        if not vbin("autoclip"):
            return out(400, {"detail": "Mesin AutoClip belum dipasang."})
        v = os.path.join(INBOX, os.path.basename(req.get("video") or ""))
        if not req.get("video") or not os.path.isfile(v):
            return out(400, {"detail": "Video belum terkirim."})
        srt = os.path.join(INBOX, os.path.basename(req["srt"])) if req.get("srt") else ""
        if srt and not os.path.isfile(srt):
            srt = ""
        if any(x.get("state") == "running" for x in JOBS.values()):
            return out(409, {"detail": "AutoClip masih memproses video lain. Tunggu sampai selesai."})
        jid = uuid.uuid4().hex[:12]
        JOBS[jid] = {"id": jid, "state": "running", "progress": 0, "msg": "Memulai AutoClip…", "clips": []}
        threading.Thread(target=run_worker, args=(jid, {**req, "video": v, "srt": srt}), daemon=True).start()
        return out(200, {"job": jid})
    if route == "/engine/job":
        j = JOBS.get(q.get("id", ""))
        if not j:
            return out(404, {"detail": "Tidak ada."})
        return out(200, {k: ([{kk: vv for kk, vv in c_.items() if kk != "file"} for c_ in v] if k == "clips" else v) for k, v in j.items() if k != "pid"})
    if route == "/engine/cancel" and h.command == "POST":
        j = JOBS.get(req.get("id", ""))
        if j and j.get("pid") and j.get("state") == "running":
            j["cancel"] = True
            try:
                os.kill(j["pid"], 15)
            except OSError:
                pass
        return out(200, {"ok": True})
    return out(404, {"detail": "Tidak dikenal."})
