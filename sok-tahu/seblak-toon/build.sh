#!/bin/sh
# Render the full toon film: frames → video, events → mix, mux with loudness normalisation.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 30 --workers 6 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
ffmpeg -y -v error -i "$HERE/out/video.mp4" -i "$HERE/out/mix.wav" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest "$HERE/seblak-toon.mp4"
