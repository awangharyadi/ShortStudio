#!/usr/bin/env python3
"""Studio Shorts bridge: lets the Studio Shorts page talk to AI servers on this computer.

Browsers block a web page from calling ComfyUI directly
(CORS and origin checks). This small server sits in between:

  http://127.0.0.1:8765/            -> serves studio-shorts-lokal.html (if it sits next to this file)
  http://127.0.0.1:8765/comfy/...   -> ComfyUI      (default http://127.0.0.1:8188)
  http://127.0.0.1:8765/tts/edge    -> free Microsoft Edge voices (pip install edge-tts), with word timings

Only Python 3.8+ is needed, no extra packages. Run:

  python studio-bridge.py
  python studio-bridge.py --comfy https://xxxx-8188.proxy.runpod.net   # ComfyUI on a rented GPU

It listens on 127.0.0.1 only, so other devices on your network cannot use it.
"""
import argparse
import asyncio
import base64
import json
import http.client
import os
import re
import sys
import threading
import webbrowser
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
HOP = {"connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailers",
       "transfer-encoding", "upgrade", "host", "origin", "referer", "content-length"}
TARGETS = {}
# edge-tts lives in a private virtual environment next to the app, so it works with Homebrew Python too
# (Homebrew blocks "pip install --user": PEP 668 "externally-managed-environment").
VENV = os.path.join(HERE, ".venv-studio")


def venv_site():
    tag = "python%d.%d" % sys.version_info[:2]
    for p in (os.path.join(VENV, "lib", tag, "site-packages"), os.path.join(VENV, "Lib", "site-packages")):
        if os.path.isdir(p):
            return p
    return None


def use_venv():
    p = venv_site()
    if p and p not in sys.path:
        import site
        site.addsitedir(p)


use_venv()


def cors(h):
    h.send_header("Access-Control-Allow-Origin", "*")
    h.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    h.send_header("Access-Control-Allow-Headers", "*")
    h.send_header("Access-Control-Allow-Private-Network", "true")
    h.send_header("Access-Control-Expose-Headers", "*")


COMFY = {"auto": True, "ok": None, "at": 0.0}


def comfy_base():
    """ComfyUI listens on 8188 (classic) or 8000 (ComfyUI Desktop on Mac): use whichever is up, unless --comfy was given."""
    import socket
    import time
    base = TARGETS.get("comfy", "http://127.0.0.1:8188")
    if not COMFY["auto"]:
        return base
    if COMFY["ok"] and time.time() - COMFY["at"] < 20:
        return COMFY["ok"]
    ports = [8188, 8000, 8001, 8189]
    if COMFY["ok"]:
        ports.insert(0, int(COMFY["ok"].rsplit(":", 1)[1]))
    for p in ports:
        try:
            socket.create_connection(("127.0.0.1", p), timeout=0.35).close()
            COMFY["ok"], COMFY["at"] = "http://127.0.0.1:%d" % p, time.time()
            return COMFY["ok"]
        except OSError:
            continue
    COMFY["ok"] = None
    return base


class Bridge(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "StudioBridge/1.0"

    def log_message(self, fmt, *args):
        sys.stdout.write("  %s\n" % (fmt % args))

    def do_OPTIONS(self):
        self.send_response(204)
        cors(self)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        self.route()

    def do_POST(self):
        self.route()

    def do_PUT(self):
        self.route()

    def do_DELETE(self):
        self.route()

    def reply(self, code, body, ctype="text/plain; charset=utf-8"):
        data = body.encode("utf-8") if isinstance(body, str) else body
        self.send_response(code)
        cors(self)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    # Book covers for the Podcast tab: search Open Library and Google Books from here (no CORS limits),
    # and pass cover images through so the page can draw them on its canvas. Only these hosts are fetched.
    COVER_HOSTS = ("covers.openlibrary.org", "books.google.com", "books.googleusercontent.com", "archive.org")

    def book_cover(self, path):
        import urllib.request
        q = urllib.parse.parse_qs(urllib.parse.urlparse(path).query)
        def get(url, limit=6 << 20):
            req = urllib.request.Request(url, headers={"User-Agent": "StudioShorts/1.0 (podcast cover search)"})
            with urllib.request.urlopen(req, timeout=15) as r:
                data = r.read(limit + 1)
                if len(data) > limit:
                    raise ValueError("terlalu besar")
                return data, r.headers.get("Content-Type", "")
        try:
            if path.startswith("/bookcover/search"):
                term = (q.get("q") or [""])[0].strip()[:200]
                if not term:
                    return self.reply(400, json.dumps({"detail": "Tulis judul buku."}), "application/json")
                out, seen = [], set()
                try:
                    d, _ = get("https://openlibrary.org/search.json?" + urllib.parse.urlencode({"q": term, "fields": "title,author_name,cover_i,first_publish_year", "limit": 12}))
                    for x in json.loads(d).get("docs", []):
                        if x.get("cover_i"):
                            cid = x["cover_i"]
                            out.append({"title": x.get("title", ""), "author": ", ".join(x.get("author_name", [])[:2]), "year": x.get("first_publish_year") or "",
                                        "thumb": "https://covers.openlibrary.org/b/id/%s-M.jpg" % cid, "img": "https://covers.openlibrary.org/b/id/%s-L.jpg" % cid, "src": "Open Library"})
                except Exception:
                    pass
                try:
                    d, _ = get("https://www.googleapis.com/books/v1/volumes?" + urllib.parse.urlencode({"q": term, "maxResults": 12, "printType": "books"}))
                    for it in json.loads(d).get("items", []):
                        v = it.get("volumeInfo", {})
                        il = v.get("imageLinks") or {}
                        t = (il.get("thumbnail") or il.get("smallThumbnail") or "").replace("http://", "https://")
                        if t:
                            big = re.sub(r"&edge=curl", "", t)
                            big = re.sub(r"zoom=\d", "zoom=3", big) if "zoom=" in big else big
                            out.append({"title": v.get("title", ""), "author": ", ".join((v.get("authors") or [])[:2]), "year": (v.get("publishedDate") or "")[:4],
                                        "thumb": t, "img": big, "alt": t, "src": "Google Books"})
                except Exception:
                    pass
                uniq = []
                for x in out:
                    if x["img"] not in seen:
                        seen.add(x["img"])
                        uniq.append(x)
                return self.reply(200, json.dumps({"items": uniq[:20]}), "application/json")
            if path.startswith("/bookcover/img"):
                u = (q.get("u") or [""])[0]
                host = urllib.parse.urlparse(u).hostname or ""
                if not u.startswith("https://") or not any(host == h or host.endswith("." + h) for h in self.COVER_HOSTS):
                    return self.reply(400, json.dumps({"detail": "Alamat gambar tidak diizinkan."}), "application/json")
                d, ct = get(u)
                if not ct.startswith("image/"):
                    return self.reply(502, json.dumps({"detail": "Bukan gambar."}), "application/json")
                return self.reply(200, d, ct)
        except Exception as e:
            return self.reply(502, json.dumps({"detail": "Pencarian cover gagal: %s" % e}), "application/json")
        return self.reply(404, json.dumps({"detail": "Tidak dikenal."}), "application/json")

    def route(self):
        path = self.path
        if path.split("?", 1)[0] in ("/", "/index.html"):
            # Exact name first, then the newest download copy such as "studio-shorts-lokal (1).html".
            # The newest copy wins, so a fresh download such as "studio-shorts-lokal (1).html" replaces an older file.
            cands = sorted((n for n in os.listdir(HERE) if n.lower().startswith("studio-shorts") and n.lower().endswith(".html")),
                           key=lambda n: ("lokal" in n.lower(), os.path.getmtime(os.path.join(HERE, n))), reverse=True)  # the build with keys first, else studio-shorts.html
            for name in cands:
                f = os.path.join(HERE, name)
                if os.path.isfile(f):
                    with open(f, "rb") as fh:
                        return self.reply(200, fh.read(), "text/html; charset=utf-8")
            found = ", ".join(n for n in os.listdir(HERE) if n.lower().endswith(".html")) or "(tidak ada file .html)"
            return self.reply(404, "File studio-shorts-lokal.html tidak ditemukan di folder %s. File HTML yang ada: %s" % (HERE, found))
        if path.startswith("/ev/") and self.command in ("GET", "HEAD"):
            return self.static_ev(path)
        if path.startswith("/tts/edge") and self.command == "POST":
            return self.edge_tts()
        if path.startswith("/tts/install") and self.command == "POST":
            return self.install_edge()
        if path.startswith("/tts/ping"):
            try:
                import edge_tts  # noqa: F401
                ok = True
            except ImportError:
                ok = False
            return self.reply(200, json.dumps({"ok": True, "edge_tts": ok}), "application/json")
        if path.startswith("/gdrive/") and self.command in ("GET", "HEAD"):
            return self.gdrive(path)
        if path.startswith("/pull/"):
            return self.model_pull(path)
        if path.startswith("/social/") or path.startswith("/oauth/"):
            import studio_social  # YouTube, Instagram and TikTok publishing; tokens stay on this computer
            return studio_social.handle(self, path)
        if path.startswith("/qwen/"):
            import studio_qwen  # Qwen3-TTS (MLX) models already on this computer
            return studio_qwen.handle(self, path)
        if path.startswith("/autoclip/"):
            import studio_autoclip  # AutoClip (open-source clipper) running on this computer
            return studio_autoclip.handle(self, path)
        if path.startswith("/bookcover/") and self.command == "GET":
            return self.book_cover(path)
        if path.startswith("/bridge/ping"):
            return self.reply(200, '{"ok":true}', "application/json")
        name, _, rest = path.lstrip("/").partition("/")
        if name not in TARGETS:
            return self.reply(404, "Tidak dikenal: /%s" % name)
        base = comfy_base() if name == "comfy" else TARGETS[name]
        self.forward(base, "/" + rest)

    def static_ev(self, path):
        """Explainer 3D engine files (the "ev" folder from explainer-mesin.zip), served next to the app."""
        rel = urllib.parse.unquote(path.split("?", 1)[0])[len("/ev/"):]
        root = os.path.realpath(os.path.join(HERE, "ev"))
        f = os.path.realpath(os.path.join(root, rel))
        if not f.startswith(root + os.sep) or not os.path.isfile(f):
            hint = "" if os.path.isdir(root) else " Folder ev belum ada: ekstrak explainer-mesin.zip ke %s." % HERE
            return self.reply(404, "Tidak ada: /ev/%s.%s" % (rel, hint))
        ext = os.path.splitext(f)[1].lower()
        ctype = {".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".html": "text/html; charset=utf-8",
                 ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
                 ".wasm": "application/wasm"}.get(ext, "application/octet-stream")
        with open(f, "rb") as fh:
            return self.reply(200, fh.read(), ctype)

    def install_edge(self):
        """Install edge-tts into .venv-studio next to the app, then make it importable without restarting the bridge."""
        import importlib
        import subprocess
        pkgs = ["--upgrade", "--disable-pip-version-check", "edge-tts", "certifi"]
        in_venv = sys.prefix != getattr(sys, "base_prefix", sys.prefix)

        def run(cmd, timeout=600):
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
            return r.returncode, (r.stdout + "\n" + r.stderr).strip()

        try:
            if in_venv:
                code, log = run([sys.executable, "-m", "pip", "install"] + pkgs)
            else:
                vpy = os.path.join(VENV, "Scripts" if os.name == "nt" else "bin", "python.exe" if os.name == "nt" else "python")
                if not os.path.exists(vpy):
                    code, log = run([sys.executable, "-m", "venv", VENV], 300)
                    if code != 0:
                        tail = " ".join(log.splitlines()[-2:])[:300]
                        return self.reply(500, json.dumps({"ok": False, "detail": "Lingkungan Python tidak bisa dibuat: %s" % tail}), "application/json")
                code, log = run([vpy, "-m", "pip", "install"] + pkgs)
        except Exception as e:
            return self.reply(500, json.dumps({"ok": False, "detail": "pip tidak bisa dijalankan (%s)." % e}), "application/json")
        if code != 0:
            tail = " ".join(log.splitlines()[-3:])[:400]
            return self.reply(500, json.dumps({"ok": False, "detail": "pip gagal: %s" % tail}), "application/json")
        use_venv()
        importlib.invalidate_caches()
        try:
            import edge_tts  # noqa: F401
        except Exception as e:
            return self.reply(500, json.dumps({"ok": False, "detail": "Terpasang, tapi belum bisa dimuat (%s). Tutup jendela Terminal Studio Shorts lalu buka lagi Buka Studio Shorts.command." % e}), "application/json")
        print("  edge-tts terpasang.")
        return self.reply(200, json.dumps({"ok": True}), "application/json")

    def edge_tts(self):
        """Text to speech with Microsoft Edge neural voices; returns MP3 (base64) and word timings."""
        try:
            import edge_tts
        except ImportError:
            return self.reply(501, json.dumps({"detail": "edge-tts belum terpasang. Buka Audio > Narasi, pilih Edge, lalu tekan Pasang edge-tts. Atau tutup lalu buka lagi Buka Studio Shorts.command."}), "application/json")
        length = int(self.headers.get("Content-Length") or 0)
        try:
            req = json.loads(self.rfile.read(length) or b"{}")
        except ValueError:
            return self.reply(400, json.dumps({"detail": "Permintaan tidak valid."}), "application/json")
        text = str(req.get("text", "")).strip()[:5000]
        voice = str(req.get("voice") or "id-ID-ArdiNeural")
        rate = str(req.get("rate") or "+0%")
        if not text:
            return self.reply(400, json.dumps({"detail": "Teks narasi kosong."}), "application/json")

        async def run():
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
            except TypeError:  # edge-tts < 7 always sends word boundaries
                comm = edge_tts.Communicate(text, voice, rate=rate)
            audio, words = bytearray(), []
            async for ch in comm.stream():
                if ch["type"] == "audio":
                    audio += ch["data"]
                elif ch["type"] == "WordBoundary":
                    words.append({"text": ch["text"], "start_ms": ch["offset"] / 1e4, "end_ms": (ch["offset"] + ch["duration"]) / 1e4})
            return bytes(audio), words

        import time
        last = None
        audio, words = b"", []
        for attempt in range(4):  # the service sometimes drops a request (close code 1006, rate limiting): wait and retry
            try:
                audio, words = asyncio.run(run())
                if audio:
                    break
                last = "tidak ada audio"
            except Exception as e:  # network down, unknown voice, service error
                last = e
                if "voice" in str(e).lower() and "invalid" in str(e).lower():
                    break
            time.sleep(1.5 * (attempt + 1))
        if not audio:
            return self.reply(502, json.dumps({"detail": "Edge TTS gagal setelah 4 kali coba (%s). Layanan suara Microsoft sedang membatasi permintaan; tunggu sebentar lalu coba lagi." % last}), "application/json")
        if not audio:
            return self.reply(502, json.dumps({"detail": "Edge TTS tidak mengembalikan audio."}), "application/json")
        self.reply(200, json.dumps({"audio": base64.b64encode(audio).decode("ascii"), "mime": "audio/mpeg", "words": words}), "application/json")

    def gdrive(self, path):
        """Public Google Drive links (shared as "anyone with the link"): list a folder, or download one file for the app to read."""
        import html as _html
        import re
        import ssl
        import urllib.request
        q = urllib.parse.parse_qs(urllib.parse.urlsplit(path).query)
        fid = (q.get("id") or [""])[0]
        if not re.fullmatch(r"[A-Za-z0-9_-]{10,}", fid):
            return self.reply(400, json.dumps({"detail": "ID Google Drive tidak valid."}), "application/json")
        try:
            import certifi
            ctx = ssl.create_default_context(cafile=certifi.where())
        except Exception:  # certifi missing: use the system certificates
            ctx = ssl.create_default_context()
        opener = urllib.request.build_opener(urllib.request.HTTPSHandler(context=ctx))
        opener.addheaders = [("User-Agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36")]
        web = os.environ.get("STUDIO_GDRIVE_WEB", "https://drive.google.com")
        dl = os.environ.get("STUDIO_GDRIVE_DL", "https://drive.usercontent.google.com")
        fail = lambda code, msg: self.reply(code, json.dumps({"detail": msg}), "application/json")
        if path.startswith("/gdrive/list"):
            try:
                with opener.open("%s/embeddedfolderview?id=%s" % (web, fid), timeout=60) as r:
                    page = r.read().decode("utf-8", "replace")
            except Exception as e:
                code = getattr(e, "code", 0)
                if code in (403, 404):
                    return fail(404, "Folder tidak bisa dibuka. Pastikan folder dibagikan sebagai \"Siapa saja yang memiliki link\".")
                return fail(502, "Google Drive tidak bisa dihubungi (%s). Periksa internet." % e)
            files = []
            for m in re.finditer(r'<div class="flip-entry" id="entry-([A-Za-z0-9_-]+)"(.*?)(?=<div class="flip-entry" id="entry-|\Z)', page, re.S):
                chunk = m.group(2)
                t = re.search(r'class="flip-entry-title"[^>]*>(.*?)</div>', chunk, re.S)
                name = _html.unescape(re.sub(r"<[^>]+>", "", t.group(1))).strip() if t else ""
                href = re.search(r'href="([^"]+)"', chunk)
                folder = bool(href and "/folders/" in href.group(1))
                files.append({"id": m.group(1), "name": name or m.group(1), "folder": folder})
            title = re.search(r"<title>(.*?)</title>", page, re.S)
            if not files and "flip-entry" not in page:
                return fail(404, "Daftar file tidak terbaca. Pastikan link folder benar dan dibagikan untuk siapa saja yang memiliki link.")
            return self.reply(200, json.dumps({"title": _html.unescape(title.group(1)).strip() if title else "", "files": files}), "application/json")
        # one file: stream it back so the browser can read it (Drive blocks direct browser downloads)
        try:
            r = opener.open("%s/download?id=%s&export=download&confirm=t" % (dl, fid), timeout=120)
        except Exception as e:
            code = getattr(e, "code", 0)
            if code in (403, 404):
                return fail(404, "File tidak bisa diunduh. Pastikan file dibagikan untuk siapa saja yang memiliki link.")
            return fail(502, "Google Drive tidak bisa dihubungi (%s)." % e)
        ctype = r.headers.get("Content-Type", "application/octet-stream")
        if ctype.startswith("text/html"):
            r.close()
            return fail(403, "Google Drive menolak unduhan (kuota unduhan file ini habis, atau file tidak dibagikan publik). Coba lagi nanti, atau unduh manual lalu pilih filenya.")
        cd = r.headers.get("Content-Disposition", "")
        m = re.search(r"filename\*=UTF-8''([^;]+)", cd) or re.search(r'filename="([^"]+)"', cd)
        name = urllib.parse.unquote(m.group(1)) if m else ""
        size = r.headers.get("Content-Length")
        self.send_response(200)
        cors(self)
        self.send_header("Content-Type", ctype)
        self.send_header("X-File-Name", urllib.parse.quote(name))
        if size:
            self.send_header("Content-Length", size)
        else:
            self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()
        try:
            while True:
                chunk = r.read(256 * 1024)
                if not chunk:
                    break
                self.wfile.write(chunk if size else b"%x\r\n%s\r\n" % (len(chunk), chunk))
            if not size:
                self.wfile.write(b"0\r\n\r\n")
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            r.close()

    def model_pull(self, path):
        """Download an Ollama model in the background: keeps going when the page is closed or reloaded.
        POST /pull/start {"model": "..."} starts it; GET /pull/status reports progress."""
        if path.startswith("/pull/start") and self.command == "POST":
            length = int(self.headers.get("Content-Length") or 0)
            try:
                model = str(json.loads(self.rfile.read(length) or b"{}").get("model") or "").strip()
            except ValueError:
                model = ""
            if not model:
                return self.reply(400, json.dumps({"detail": "Nama model kosong."}), "application/json")
            with PULL_LOCK:
                busy = PULL.get("running") and PULL.get("model") == model
                if not busy:
                    PULL.clear()
                    PULL.update({"model": model, "running": True, "status": "mulai", "completed": 0, "total": 0, "error": None, "done": False})
                    threading.Thread(target=pull_worker, args=(model,), daemon=True).start()
            return self.reply(200, json.dumps(dict(PULL)), "application/json")
        if path.startswith("/pull/status"):
            with PULL_LOCK:
                return self.reply(200, json.dumps(dict(PULL)), "application/json")
        return self.reply(404, json.dumps({"detail": "Tidak dikenal."}), "application/json")

    def forward(self, base, rest):
        u = urllib.parse.urlsplit(base)
        conn_cls = http.client.HTTPSConnection if u.scheme == "https" else http.client.HTTPConnection
        port = u.port or (443 if u.scheme == "https" else 80)
        target_path = (u.path.rstrip("/") + rest) or "/"
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        headers = {k: v for k, v in self.headers.items() if k.lower() not in HOP}
        headers["Host"] = u.hostname if u.port is None else "%s:%d" % (u.hostname, u.port)
        try:
            conn = conn_cls(u.hostname, port, timeout=3600)
            conn.request(self.command, target_path, body=body, headers=headers)
            res = conn.getresponse()
        except Exception as e:  # server not running, wrong port, etc.
            return self.reply(502, "Bridge tidak bisa menghubungi %s (%s). Pastikan servernya sudah jalan." % (base, e))
        self.send_response(res.status, res.reason)
        cors(self)
        for k, v in res.getheaders():
            if k.lower() not in HOP and not k.lower().startswith("access-control-"):
                self.send_header(k, v)
        if res.status in (204, 304) or self.command == "HEAD":
            self.send_header("Content-Length", "0")
            self.end_headers()
            conn.close()
            return
        self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()
        try:
            while True:
                chunk = res.read1(64 * 1024) if hasattr(res, "read1") else res.read(64 * 1024)  # pass progress lines on at once
                if not chunk:
                    break
                self.wfile.write(b"%x\r\n%s\r\n" % (len(chunk), chunk))
            self.wfile.write(b"0\r\n\r\n")
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            conn.close()


PULL = {}
PULL_LOCK = threading.Lock()


NET_ERR = re.compile(r"max retries|connection reset|reset by peer|timeout|timed out|EOF|broken pipe|no such host|network|TLS|unexpected end", re.I)


def pull_worker(model):
    """Stream /api/pull from Ollama into PULL; retries a dropped connection (Ollama resumes partial downloads)."""
    import time
    import urllib.request
    base = TARGETS.get("ollama", "http://127.0.0.1:11434").rstrip("/")
    for attempt in range(200):
        try:
            req = urllib.request.Request(base + "/api/pull", data=json.dumps({"model": model, "name": model, "stream": True}).encode(),
                                         headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=600) as r:
                for line in r:
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        j = json.loads(line)
                    except ValueError:
                        continue
                    with PULL_LOCK:
                        if j.get("error"):
                            if NET_ERR.search(str(j["error"])):  # download dropped: Ollama keeps the partial file, so retry
                                raise IOError(j["error"])
                            PULL.update({"error": j["error"], "running": False, "done": True})
                            return
                        PULL["status"] = j.get("status", PULL.get("status"))
                        if j.get("total"):
                            PULL["total"] = j["total"]
                            PULL["completed"] = j.get("completed", 0)
                        if j.get("status") == "success":
                            PULL.update({"running": False, "done": True})
                            return
            with PULL_LOCK:
                PULL.update({"running": False, "done": True})
            return
        except Exception as e:  # Ollama not running, network drop: wait and resume
            with PULL_LOCK:
                PULL["status"] = "koneksi terputus, melanjutkan unduhan (%s)" % str(e)[:120]
            time.sleep(min(30, 3 * (attempt + 1)))
    with PULL_LOCK:
        PULL.update({"error": "Unduhan gagal setelah beberapa kali coba. Pastikan Ollama terbuka dan internet tersambung.", "running": False, "done": True})


def main():
    ap = argparse.ArgumentParser(description="Bridge between Studio Shorts and local AI servers")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--comfy", default=os.environ.get("COMFY_URL", "http://127.0.0.1:8188"))
    ap.add_argument("--ollama", default=os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434"))
    ap.add_argument("--no-open", action="store_true", help="do not open the browser")
    a = ap.parse_args()
    TARGETS.update({"comfy": a.comfy, "ollama": a.ollama})
    COMFY["auto"] = a.comfy.rstrip("/") == "http://127.0.0.1:8188" and not os.environ.get("COMFY_URL")
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", a.port), Bridge)
    except OSError as e:
        if e.errno in (48, 98):  # address already in use (macOS, Linux)
            print("Port %d sudah dipakai: Studio Shorts kemungkinan sudah jalan di jendela Terminal lain." % a.port)
            print("Buka http://127.0.0.1:%d/ di browser, atau tutup server lama (Ctrl+C) lalu jalankan lagi." % a.port)
            if not a.no_open:
                webbrowser.open("http://127.0.0.1:%d/" % a.port)
            sys.exit(1)
        raise
    print("Studio Shorts bridge jalan di http://127.0.0.1:%d" % a.port)
    print("  Buka aplikasi:  http://127.0.0.1:%d/" % a.port)
    for k, v in TARGETS.items():
        print("  /%-9s -> %s" % (k, v))
    try:
        import edge_tts  # noqa: F401
        print("  /tts/edge   -> suara Edge gratis (edge-tts terpasang)")
    except ImportError:
        print("  /tts/edge   -> belum aktif: pasang dari aplikasi (Audio > Narasi > Edge > Pasang edge-tts)")
    print("  /gdrive     -> ambil ebook dari link Google Drive publik")
    print("Tekan Ctrl+C untuk berhenti.")
    if not a.no_open:
        threading.Timer(0.8, webbrowser.open, ["http://127.0.0.1:%d/" % a.port]).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
