#!/bin/sh
# sh bench/cli.sh [pincher] : the command never writes over the picture it was
# given, however the two names are spelled, and takes one picture at a time.
set -e
pincher=$(command -v "${1:-pincher}")
case "$pincher" in /*) ;; *) pincher="$PWD/$pincher" ;; esac
cd "$(dirname "$0")"
[ -f pictures/clear/square.png ] || node pictures.mjs pictures
dir=$(mktemp -d)
trap 'rm -rf "${dir:?}"' EXIT
for f in in before other; do cp pictures/clear/square.png "$dir/$f.png"; done
cd "$dir"
mkdir sub
ln -s in.png link.png
ln in.png hard.png

n=0
refused() {
  if "$pincher" "$@" 2>said; then echo "BAD: pincher $* went ahead"; exit 1; fi
  grep -q '^pincher: ' said || { echo "BAD: pincher $* did not say why"; exit 1; }
  cmp -s in.png before.png || { echo "BAD: pincher $* changed the picture"; exit 1; }
  n=$((n + 1))
}
for out in in.png ./in.png sub/../in.png "$dir/in.png" link.png hard.png; do refused in.png -o "$out"; done
refused ./in.png -o in.png
refused link.png -o in.png
refused in.png other.png -o out.svg
[ ! -e out.svg ] || { echo "BAD: two pictures still made a drawing"; exit 1; }

# A drawing made earlier can still be replaced.
"$pincher" in.png -o out.svg 2>/dev/null
"$pincher" in.png -o out.svg 2>/dev/null
grep -q '<svg' out.svg
cmp in.png before.png
echo "the picture is safe: $n ways to lose it were refused"
