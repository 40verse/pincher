#!/bin/sh
# sh bench/run.sh : reruns the whole race. About ten minutes on a quiet machine.
# Needs Node 22.2 or later and Python 3. Set POTRACE=potrace if you have it.
set -e
cd "$(dirname "$0")"
[ -x ../bin/pincher ] || { echo "build Pincher first: mkdir -p bin && blood build pincher.main -o bin/pincher"; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund
[ -f pictures/stamp.png ] || node pictures.mjs pictures
export PYTHONPATH="$PWD/python:$PYTHONPATH"
python3 -c 'import vtracer' 2>/dev/null || python3 -m pip install --quiet --target python vtracer==1.1.0
PINCHER="${PINCHER:-../bin/pincher}" node race.mjs
echo "results are in bench/race-out/results.md"
