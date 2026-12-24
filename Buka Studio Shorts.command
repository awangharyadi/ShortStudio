#!/bin/bash
# Studio Shorts: starts the local server (it opens the app in the browser by itself).
cd "$(dirname "$0")" || exit 1
OLD=$(lsof -ti tcp:8765 2>/dev/null)
if [ -n "$OLD" ]; then
  echo "Menutup server lama di port 8765..."
  kill $OLD 2>/dev/null
  sleep 1
fi
# edge-tts (free voices) goes into a private environment next to the app: Homebrew Python does not allow
# "pip install" into itself (externally-managed-environment).
PY=python3
[ -x ".venv-studio/bin/python" ] && PY=".venv-studio/bin/python"
if ! "$PY" -c "import edge_tts" 2>/dev/null; then
  echo "Memasang suara Edge (edge-tts), sekali saja..."
  [ -x ".venv-studio/bin/python" ] || python3 -m venv .venv-studio
  if .venv-studio/bin/python -m pip install --upgrade --disable-pip-version-check edge-tts certifi; then
    PY=".venv-studio/bin/python"
  else
    echo "Gagal memasang edge-tts. Bisa dicoba lagi dari aplikasi: Audio > Narasi > Edge > Pasang edge-tts."
  fi
fi
echo "Studio Shorts jalan. Biarkan jendela ini terbuka selama memakai aplikasi."
exec "$PY" studio-bridge.py
