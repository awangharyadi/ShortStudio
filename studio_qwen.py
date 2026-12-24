"""Studio Shorts · Qwen3-TTS (MLX) on this computer.

Finds a Python that already has mlx-audio (or installs it into .venv-qwen next to the app), finds the
Qwen3-TTS models already downloaded in the Hugging Face cache, keeps one worker process with the model
loaded, and turns text into WAV. Voice samples for cloning stay in ~/.studio-shorts/qwen/voices.
Only the app's own page (http://127.0.0.1:<port>) may call these routes.
"""
import base64
import glob
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.expanduser("~")
DATA = os.path.join(HOME, ".studio-shorts", "qwen")
VOICES = os.path.join(DATA, "voices")
QVENV = os.path.join(HERE, ".venv-qwen")
WORKER_PY = os.path.join(HERE, "studio_qwen_worker.py")
ST = {"py": None, "ver": "", "at": 0.0, "install": {"state": "idle", "log": "", "at": 0}}
W = {"p": None, "py": None, "lock": threading.Lock(), "err": "", "langs": {}}
ID_RE = re.compile(r"^[a-f0-9]{12}$")


def hub_dir():
    hf = os.environ.get("HF_HOME") or os.path.join(HOME, ".cache", "huggingface")
    return os.environ.get("HF_HUB_CACHE") or os.path.join(hf, "hub")


def models():
    out = []
    for d in sorted(glob.glob(os.path.join(hub_dir(), "models--*Qwen3-TTS*"))):
        name = os.path.basename(d)[len("models--"):]
        mid = name.replace("--", "/", 1)
        snaps = glob.glob(os.path.join(d, "snapshots", "*"))
        ready = any(glob.glob(os.path.join(s, "*.safetensors")) for s in snaps)
        kind = "clone" if "-Base" in mid else "custom" if "CustomVoice" in mid else "design" if "VoiceDesign" in mid else "other"
        size = re.search(r"(\d+(?:\.\d+)?B)", mid)
        out.append({"id": mid, "ready": ready, "kind": kind, "size": size.group(1) if size else ""})
    out.sort(key=lambda m: (not m["ready"], m["kind"] != "clone", m["id"]))
    return out


def py_candidates():
    c = []
    env = os.environ.get("QWEN_TTS_PYTHON")
    if env:
        c.append(env)
    c.append(os.path.join(QVENV, "bin", "python"))
    c += sorted(glob.glob(os.path.join(HOME, ".pyenv", "versions", "*", "bin", "python3")), reverse=True)
    c += glob.glob(os.path.join(HOME, ".local", "share", "uv", "tools", "*", "bin", "python"))
    for s in glob.glob(os.path.join(HOME, ".local", "bin", "mlx_audio*")):
        try:
            first = open(s, "rb").readline().decode("utf-8", "replace")
            if first.startswith("#!") and "python" in first:
                c.append(first[2:].strip().split()[0])
        except OSError:
            pass
    c += glob.glob(os.path.join(HOME, "*", ".venv", "bin", "python")) + glob.glob(os.path.join(HOME, "*", "venv", "bin", "python"))
    c += glob.glob(os.path.join(HOME, "*", "*", ".venv", "bin", "python"))
    c += [os.path.join(HOME, "ComfyUI-Installs", "ComfyUI", "ComfyUI", ".venv", "bin", "python"), sys.executable,
          "/opt/homebrew/bin/python3", "/usr/local/bin/python3"]
    seen, out = set(), []
    for p in c:
        if p and os.path.isfile(p) and os.access(p, os.X_OK) and p not in seen:
            seen.add(p)
            out.append(p)
    return out


def probe(py):
    try:
        r = subprocess.run([py, "-c", "import mlx_audio.tts.utils as u, mlx_audio as m; print(getattr(m, '__version__', 'ok'))"],
                           capture_output=True, text=True, timeout=90)
        if r.returncode == 0:
            return (r.stdout.strip().splitlines() or ["ok"])[-1][:40]
    except Exception:
        pass
    return None


def find_py(force=False):
    if ST["py"] and not force and os.path.isfile(ST["py"]):
        return ST["py"]
    if not force and time.time() - ST["at"] < 30:
        return ST["py"]
    ST["at"] = time.time()
    for p in py_candidates():
        v = probe(p)
        if v:
            ST["py"], ST["ver"] = p, v
            return p
    ST["py"], ST["ver"] = None, ""
    return None


def voices():
    out = []
    for f in sorted(glob.glob(os.path.join(VOICES, "*.json"))):
        try:
            j = json.load(open(f))
            if os.path.isfile(os.path.join(VOICES, j["id"] + ".wav")):
                out.append({"id": j["id"], "name": j.get("name", ""), "text": j.get("text", ""), "dur": j.get("dur", 0), "lang": j.get("lang", "auto")})
        except (OSError, ValueError, KeyError):
            pass
    return out


def install():
    I = ST["install"]
    if I["state"] == "running":
        return
    I.update(state="running", log="Menyiapkan lingkungan Python khusus Qwen3 TTS…", at=time.time())

    def go():
        try:
            vpy = os.path.join(QVENV, "bin", "python")
            if not os.path.isfile(vpy):
                base = getattr(sys, "_base_executable", None) or sys.executable
                r = subprocess.run([base, "-m", "venv", QVENV], capture_output=True, text=True, timeout=300)
                if r.returncode != 0:
                    raise RuntimeError("venv gagal: " + (r.stderr or r.stdout)[-300:])
            I["log"] = "Mengunduh dan memasang mlx-audio (bisa 3–10 menit, ukurannya beberapa ratus MB)…"
            p = subprocess.Popen([vpy, "-m", "pip", "install", "--upgrade", "--disable-pip-version-check", "mlx-audio"],
                                 stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            tail = []
            for line in p.stdout:
                line = line.strip()
                if line:
                    tail = (tail + [line])[-6:]
                    if line.startswith(("Collecting", "Downloading", "Installing", "Successfully")):
                        I["log"] = line[:160]
            if p.wait() != 0:
                raise RuntimeError("pip gagal: " + " ".join(tail)[-400:])
            if not probe(vpy):
                raise RuntimeError("mlx-audio terpasang tetapi belum bisa dimuat. Pastikan Mac memakai chip Apple (M1 atau lebih baru).")
            ST["py"], ST["at"] = None, 0
            find_py(True)
            I.update(state="done", log="Mesin Qwen3 TTS terpasang.")
        except Exception as e:
            I.update(state="error", log=str(e)[:500])

    threading.Thread(target=go, daemon=True).start()


# ---------------------------------------------------------------- worker
def worker(py):
    p = W["p"]
    if p and p.poll() is None and W["py"] == py:
        return p
    if p and p.poll() is None:
        p.kill()
    os.makedirs(DATA, exist_ok=True)
    env = dict(os.environ)
    env.setdefault("HF_HUB_OFFLINE", "1")  # the models are already on this computer
    env["PYTHONUNBUFFERED"] = "1"
    errlog = open(os.path.join(DATA, "worker.log"), "ab")
    p = subprocess.Popen([py, "-u", WORKER_PY], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=errlog, text=True, bufsize=1, env=env, cwd=DATA)
    W["p"], W["py"] = p, py
    t0 = time.time()
    while time.time() - t0 < 120:
        line = p.stdout.readline()
        if not line:
            break
        if line.startswith("@@QWEN@@ ") and json.loads(line[9:]).get("ready"):
            return p
    raise RuntimeError("Mesin Qwen3 TTS tidak mau menyala. Lihat ~/.studio-shorts/qwen/worker.log.")


def ask(req, timeout=900):
    py = find_py()
    if not py:
        raise RuntimeError("mlx-audio belum ada di komputer ini. Tekan Pasang mesin Qwen3 TTS.")
    with W["lock"]:
        p = worker(py)
        req["id"] = uuid.uuid4().hex[:8]
        p.stdin.write(json.dumps(req) + "\n")
        p.stdin.flush()
        box, done = {}, threading.Event()

        def read():
            for line in p.stdout:
                if line.startswith("@@QWEN@@ "):
                    try:
                        j = json.loads(line[9:])
                    except ValueError:
                        continue
                    if j.get("id") == req["id"]:
                        box.update(j)
                        break
            done.set()

        threading.Thread(target=read, daemon=True).start()
        if not done.wait(timeout):
            p.kill()
            raise RuntimeError("Qwen3 TTS terlalu lama (lebih dari %d menit). Coba teks yang lebih pendek." % (timeout // 60))
        if not box:
            raise RuntimeError("Mesin Qwen3 TTS berhenti. Lihat ~/.studio-shorts/qwen/worker.log.")
        if not box.get("ok"):
            raise RuntimeError(box.get("error") or "Qwen3 TTS gagal.")
        return box


# ---------------------------------------------------------------- http
def handle(h, path):
    port = h.server.server_address[1]
    own = {"http://127.0.0.1:%d" % port, "http://localhost:%d" % port}
    origin = h.headers.get("Origin")
    route, _, qs = path.partition("?")
    q = dict(urllib.parse.parse_qsl(qs))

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

    if origin and origin not in own:
        return out(403, {"detail": "Qwen3 TTS hanya bisa dipakai dari Studio Shorts versi lokal (http://127.0.0.1:%d)." % port})
    n = int(h.headers.get("Content-Length") or 0)
    if n > 40 * 1024 * 1024:
        return out(413, {"detail": "File terlalu besar."})
    body = h.rfile.read(n) if n else b""

    try:
        if route == "/qwen/status":
            py = find_py(q.get("recheck") == "1")
            return out(200, {"ok": bool(py), "python": py or "", "mlx_audio": ST["ver"], "models": models(), "voices": voices(),
                             "install": ST["install"], "worker": bool(W["p"] and W["p"].poll() is None),
                             "langs": W["langs"]})
        if route == "/qwen/install" and h.command == "POST":
            install()
            return out(200, {"install": ST["install"]})
        if route == "/qwen/voice" and h.command == "POST":
            if not body.startswith(b"RIFF") or body[8:12] != b"WAVE":
                return out(400, {"detail": "Contoh suara harus WAV."})
            os.makedirs(VOICES, exist_ok=True)
            vid = uuid.uuid4().hex[:12]
            name = urllib.parse.unquote(h.headers.get("X-Name") or "Suara saya")[:60]
            text = urllib.parse.unquote(h.headers.get("X-Text") or "")[:600]
            lang = urllib.parse.unquote(h.headers.get("X-Lang") or "auto")[:20]
            dur = float(h.headers.get("X-Dur") or 0)
            with open(os.path.join(VOICES, vid + ".wav"), "wb") as f:
                f.write(body)
            json.dump({"id": vid, "name": name, "text": text, "lang": lang, "dur": round(dur, 1)}, open(os.path.join(VOICES, vid + ".json"), "w"))
            return out(200, {"id": vid, "voices": voices()})
        if route == "/qwen/voice/edit" and h.command == "POST":
            j = json.loads(body or b"{}")
            vid = str(j.get("id", ""))
            f = os.path.join(VOICES, vid + ".json")
            if not ID_RE.match(vid) or not os.path.isfile(f):
                return out(404, {"detail": "Suara tidak ditemukan."})
            m = json.load(open(f))
            if j.get("delete"):
                for ext in (".json", ".wav"):
                    try:
                        os.remove(os.path.join(VOICES, vid + ext))
                    except OSError:
                        pass
            else:
                for k in ("name", "text", "lang"):
                    if k in j:
                        m[k] = str(j[k])[:600]
                json.dump(m, open(f, "w"))
            return out(200, {"voices": voices()})
        if route == "/qwen/tts" and h.command == "POST":
            j = json.loads(body or b"{}")
            text = str(j.get("text", "")).strip()[:6000]
            if not text:
                return out(400, {"detail": "Teks narasi kosong."})
            ms = [m for m in models() if m["ready"]]
            mid = str(j.get("model") or "")
            if not any(m["id"] == mid for m in ms):
                mid = ms[0]["id"] if ms else ""
            if not mid:
                return out(400, {"detail": "Model Qwen3-TTS belum ada di ~/.cache/huggingface. Unduh dulu, misalnya mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16."})
            req = {"model": mid, "text": text, "lang": str(j.get("lang") or "auto")[:20], "temperature": j.get("temperature")}
            vid = str(j.get("voice") or "")
            kind = next(m["kind"] for m in ms if m["id"] == mid)
            if kind == "clone":
                if not ID_RE.match(vid) or not os.path.isfile(os.path.join(VOICES, vid + ".wav")):
                    return out(400, {"detail": "Pilih atau tambahkan contoh suara dulu. Model %s meniru suara dari contoh rekaman." % mid.split("/")[-1]})
                meta = json.load(open(os.path.join(VOICES, vid + ".json")))
                if not meta.get("text"):
                    return out(400, {"detail": "Isi transkrip contoh suara \"%s\" dulu (kalimat yang diucapkan di rekaman itu)." % meta.get("name", "")})
                req.update(ref_audio=os.path.join(VOICES, vid + ".wav"), ref_text=meta["text"])
            elif kind == "custom" and j.get("speaker"):
                req["speaker"] = str(j["speaker"])[:40]
            if j.get("instruct"):
                req["instruct"] = str(j["instruct"])[:300]
            fd, tmp = tempfile.mkstemp(suffix=".wav", dir=DATA if os.path.isdir(DATA) else None)
            os.close(fd)
            req["out"] = tmp
            t0 = time.time()
            r = ask(req)
            if r.get("langs"):
                W["langs"][mid] = r["langs"]
            with open(tmp, "rb") as f:
                audio = f.read()
            os.remove(tmp)
            return out(200, {"audio": base64.b64encode(audio).decode(), "mime": "audio/wav", "model": mid, "dur": r.get("dur", 0),
                             "secs": round(time.time() - t0, 1), "words": []})
    except RuntimeError as e:
        return out(500, {"detail": str(e)})
    except Exception as e:
        return out(500, {"detail": "Qwen3 TTS: %s" % e})
    return out(404, {"detail": "Tidak dikenal."})
