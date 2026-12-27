#!/bin/sh
# Makes the ad. Run the steps in this order:
#   sh make.sh art     draws the artwork, and Pincher traces it
#   sh make.sh build   builds the renderer
#   sh make.sh pour    works out how the drop splashes
#   sh make.sh sound   writes the soundtrack, and speaks VOICE over it if you set one
#   sh make.sh tall    1080x1920, or: wide, loop, still
#
# Needs Pincher built in ../bin, Blood 0.0.23, Node 22.2 or later, ffmpeg, and
# FONT set to a copy of SourceCodePro-Regular.ttf for the license page.
# A full cut is 3,090 frames: about 75 minutes on 12 threads, and 19 GB in
# FRAMES while it runs. MANY=8 is a quick look, MANY=32 is the real thing.
set -e
cd "$(dirname "$0")"
PINCHER="${PINCHER:-../bin/pincher}"
PORTRAIT="${PORTRAIT:-../bench/pictures/poster.png}"
# The colour that turns into another one in the portrait, and what it turns into.
FROM="${FROM:-#f87911}"
TO="${TO:-#a90c17}"
FFMPEG="${FFMPEG:-ffmpeg}"
JOBS="${JOBS:-$(nproc)}"
MANY="${MANY:-32}"
FRAMES="${FRAMES:-frames}"
mkdir -p out

# frames WIDE HIGH FIRST LAST [STOP] : every frame, JOBS programs side by side.
# They go in a new folder inside FRAMES, so nothing else there is touched and
# two cuts can be made at once. Only that folder is removed when this ends.
frames() {
  mkdir -p "$FRAMES"
  cut=$(mktemp -d "$FRAMES/cut.XXXXXX")
  trap 'rm -rf "${cut:?}"' EXIT
  trap 'exit 1' HUP INT TERM
  k=0
  while [ "$k" -lt "$JOBS" ]; do
    nice -n 10 ./bin/ad art "$cut" "$1" "$2" "$MANY" $(($3 + k)) "$4" "$JOBS" $5 2>/dev/null &
    k=$((k + 1))
  done
  wait
  [ "$(ls "$cut" | grep -c 'rgb$')" -eq $(($4 - $3)) ] || { echo "some frames are missing"; exit 1; }
}

# film WIDE HIGH FIRST LAST OUT [ffmpeg options] : joins the frames
film() {
  size="$1x$2" n=$3 last=$4 to=$5
  shift 5
  while [ "$n" -lt "$last" ]; do cat "$cut/$n.rgb"; n=$((n + 1)); done |
    "$FFMPEG" -v error -y -f rawvideo -pix_fmt rgb24 -s "$size" -r 60 -i - "$@" \
      -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p \
      -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$to"
  echo "$to"
}

trace() { "$PINCHER" "art/$1.png" -o "art/$1.svg" $2; }

# Without the last two options, the encoder overshoots full scale on the claw's bite.
AAC='-c:a aac -b:a 256k -aac_pns 0 -aac_is 0'

case "$1" in
  art)
    [ -d node_modules ] || npm install --no-audit --no-fund
    [ -f ../bench/pictures/valley.png ] || node ../bench/pictures.mjs ../bench/pictures
    [ -n "$DRAWN" ] || node art.mjs art
    for p in valley badge ink glow; do cp "../bench/pictures/$p.png" art/; done
    cp "$PORTRAIT" art/portrait.png
    trace palm "-c 12 --speck 40"
    trace finger "-c 12 --speck 40"
    trace letters-wide "-c 2 --size 4000"
    trace letters-tall "-c 2 --size 4000"
    trace paper "-c 8 --size 3000 --speck 3"
    for p in valley badge ink glow portrait; do trace $p "-c 96"; done
    "$PINCHER" art/portrait.png -o art/portrait-crisp.svg --crisp -c 48
    node recolor.mjs art/portrait-crisp.svg art/portrait-red.svg "$FROM" "$TO"
    node paint.mjs art
    cp valley-crabhive.jpg art/
    ;;
  build)
    mkdir -p bin
    [ -f package.lock ] || blood pkg lock
    BLOOD_CPU=native blood build ad.main -o bin/ad --opt 3
    ;;
  pour)
    # FINE is how many cells the drop is across. 32 is good enough for a look.
    mkdir -p art/pour
    ./bin/ad pour art/pour "${FINE:-64}"
    ;;
  sound)
    # VOICE is a folder with takes 1 to 9, in any format ffmpeg reads.
    if [ -n "$VOICE" ]; then
      mkdir -p out/voice
      for n in 1 2 3 4 5 6 7 8 9; do "$FFMPEG" -v error -y -i "$VOICE/$n".* -ac 1 -c:a pcm_s16le "out/voice/$n.wav"; done
      ./bin/ad sound out out/voice
    else
      ./bin/ad sound out
    fi
    ;;
  tall) frames 1080 1920 0 3090 && film 1080 1920 0 3090 out/pincher-tall.mp4 -i out/pincher-sound.wav $AAC -shortest ;;
  wide) frames 1920 1080 0 3090 && film 1920 1080 0 3090 out/pincher-wide.mp4 -i out/pincher-sound.wav $AAC -shortest ;;
  # Six silent seconds: the license, the pen, and the signature held still.
  loop) frames 1280 720 1680 2040 1914 && film 1280 720 1680 2040 out/pincher-loop.mp4 ;;
  # The name, for link previews.
  still)
    MANY=256 JOBS=1 frames 1280 640 660 661
    "$FFMPEG" -v error -y -f rawvideo -pix_fmt rgb24 -s 1280x640 -i "$cut/660.rgb" -frames:v 1 out/pincher-still.png
    ;;
  *) sed -n '2,14p' "$0" ;;
esac
