#!/bin/bash
# usage: buat.sh <short-dir>   -> TTS (missing lines), align, mix
set -e; D=$(cd "$1" && pwd); L=$(dirname "$0")
python3 $L/tts.py $D
python3 $L/rapih.py $D
python3 $L/align.py $D | tail -3
python3 $L/mesin.py $D
