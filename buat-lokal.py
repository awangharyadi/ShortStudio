"""Membuat studio-shorts-lokal.html dari studio-shorts.html, dengan API key dari kunci.local.json.

kunci.local.json tidak ikut ke Git (lihat .gitignore), begitu juga hasilnya. Tanpa file kunci,
aplikasi tetap jalan dari studio-shorts.html; key cukup diisi di Clipper > Setelan > AI.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "studio-shorts.html"), encoding="utf-8").read()
kpath = os.path.join(HERE, "kunci.local.json")
if not os.path.isfile(kpath):
    sys.exit("kunci.local.json belum ada. Salin kunci.example.json menjadi kunci.local.json lalu isi key-nya.")
keys = json.load(open(kpath, encoding="utf-8"))
for k, v in keys.items():
    if v and v in src:
        sys.exit("Berhenti: key %s ternyata ada di studio-shorts.html. Hapus dulu dari file sumber." % k)
anchor = "if(/^gemini-(1|2)\\./.test(CS.model.gemini||''))CS.model.gemini='gemini-flash-latest';"
if src.count(anchor) != 1:
    sys.exit("Penanda di studio-shorts.html tidak ditemukan; file sumber berubah.")
js = lambda v: json.dumps(str(v or "").strip())
ins = "\nif(!IN_ART){"
for name in ("gemini", "deepseek", "groq", "openrouter"):
    if (keys.get(name) or "").strip():
        ins += "if(!(CS.keys.%s||'').trim())CS.keys.%s=%s;" % (name, name, js(keys[name]))
if (keys.get("deepseek") or "").strip():
    ins += "try{if(!localStorage.getItem('studioShorts.dsInit')){CS.ai='deepseek';localStorage.setItem('studioShorts.dsInit','1')}}catch(e){}"
ins += "}"
out = os.path.join(HERE, "studio-shorts-lokal.html")
open(out, "w", encoding="utf-8").write(src.replace(anchor, anchor + ins))
os.chmod(out, 0o600)
print("Selesai: studio-shorts-lokal.html (jangan dibagikan, berisi API key).")
