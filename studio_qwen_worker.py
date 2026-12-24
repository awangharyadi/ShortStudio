"""Studio Shorts · Qwen3-TTS worker (runs under the Python that has mlx-audio).

The bridge starts this once and keeps it running, so the model stays loaded between scenes.
One JSON request per line on stdin; one answer per line on stdout, prefixed with @@QWEN@@ so
library messages printed to stdout are ignored.
"""
import json
import os
import re
import sys
import traceback
import wave

TAG = "@@QWEN@@ "
MODEL = {"id": None, "m": None}


def say(obj):
    sys.stdout.write(TAG + json.dumps(obj) + "\n")
    sys.stdout.flush()


def load(mid):
    if MODEL["id"] != mid:
        from mlx_audio.tts.utils import load_model
        MODEL["m"] = None
        MODEL["m"] = load_model(mid)
        MODEL["id"] = mid
    return MODEL["m"]


def lines_of(text, limit=240):
    """One sentence per line (the model reads line by line); very long sentences are split at commas."""
    out = []
    for para in re.split(r"\n+", text.strip()):
        for s in re.split(r"(?<=[.!?…])\s+", para.strip()):
            s = s.strip()
            while len(s) > limit:
                cut = max(s.rfind(", ", 0, limit), s.rfind("; ", 0, limit))
                if cut < limit // 3:
                    cut = s.rfind(" ", 0, limit)
                if cut <= 0:
                    break
                out.append(s[:cut + 1].strip())
                s = s[cut + 1:].strip()
            if s:
                out.append(s)
    return out


def run(req):
    import numpy as np
    m = load(req["model"])
    kw = {"lang_code": req.get("lang") or "auto"}
    if req.get("ref_audio"):
        kw["ref_audio"] = req["ref_audio"]
        kw["ref_text"] = req.get("ref_text") or None
    if req.get("speaker"):
        kw["voice"] = req["speaker"]
    if req.get("instruct"):
        kw["instruct"] = req["instruct"]
    if req.get("temperature"):
        kw["temperature"] = float(req["temperature"])
    sr, parts = 24000, []
    gap = None
    for line in lines_of(req["text"]):
        chunk = []
        for r in m.generate(text=line, **kw):
            sr = int(getattr(r, "sample_rate", 0) or getattr(m, "sample_rate", 24000) or 24000)
            chunk.append(np.asarray(r.audio, dtype=np.float32).reshape(-1))
        if not chunk:
            continue
        if gap is None:
            gap = np.zeros(int(sr * 0.18), dtype=np.float32)
        elif parts:
            parts.append(gap)
        parts.append(np.concatenate(chunk))
    if not parts:
        raise RuntimeError("Model tidak menghasilkan suara.")
    y = np.concatenate(parts)
    peak = float(np.max(np.abs(y))) or 1.0
    if peak > 0.99:
        y = y * (0.97 / peak)
    pcm = (np.clip(y, -1, 1) * 32767).astype("<i2").tobytes()
    with wave.open(req["out"], "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(pcm)
    langs = []
    try:
        langs = list(m.get_supported_languages())
    except Exception:
        pass
    return {"ok": True, "file": req["out"], "sr": sr, "dur": len(y) / sr, "langs": langs}


def main():
    say({"ready": True, "python": sys.executable})
    for raw in sys.stdin:
        raw = raw.strip()
        if not raw:
            continue
        try:
            req = json.loads(raw)
        except ValueError:
            continue
        rid = req.get("id")
        try:
            if req.get("op") == "langs":
                m = load(req["model"])
                say({"id": rid, "ok": True, "langs": list(getattr(m, "get_supported_languages", lambda: [])())})
                continue
            res = run(req)
            res["id"] = rid
            say(res)
        except Exception as e:
            traceback.print_exc(file=sys.stderr)
            say({"id": rid, "ok": False, "error": "%s: %s" % (type(e).__name__, str(e)[:500])})


if __name__ == "__main__":
    main()
