#!/bin/sh
# Makes the ad. Run the steps in this order:
#   sh make.sh art     draws the artwork, and Pincher traces it
#   sh make.sh build   builds the renderer
#   sh make.sh sound   writes the soundtrack
#   sh make.sh tall    1080x1920, or: wide, loop, still
#
# Needs Pincher built in ../bin, Blood 0.0.23, Node 22.2 or later, ffmpeg, and
# FONT set to a copy of SourceCodePro-Regular.ttf for the license page.
# A full cut is 1,080 frames: about 20 minutes on 12 threads, and 7 GB in
# FRAMES while it runs. MANY=8 is a quick look, MANY=32 is the real thing.
set -e
cd "$(dirname "$0")"
PINCHER="${PINCHER:-../bin/pincher}"
FFMPEG="${FFMPEG:-ffmpeg}"
JOBS="${JOBS:-$(nproc)}"
MANY="${MANY:-32}"
FRAMES="${FRAMES:-frames}"
mkdir -p out

# frames WIDE HIGH FIRST LAST [STOP] : every frame, JOBS programs side by side
frames() {
  rm -f "$FRAMES"/*.rgb
  mkdir -p "$FRAMES"
  k=0
  while [ "$k" -lt "$JOBS" ]; do
    nice -n 10 ./bin/ad art "$FRAMES" "$1" "$2" "$MANY" $(($3 + k)) "$4" "$JOBS" $5 2>/dev/null &
    k=$((k + 1))
  done
  wait
  [ "$(ls "$FRAMES" | grep -c 'rgb$')" -eq $(($4 - $3)) ] || { echo "some frames are missing"; exit 1; }
}

# film WIDE HIGH FIRST LAST OUT [ffmpeg options] : joins the frames
film() {
  size="$1x$2" n=$3 last=$4 to=$5
  shift 5
  while [ "$n" -lt "$last" ]; do cat "$FRAMES/$n.rgb"; n=$((n + 1)); done |
    "$FFMPEG" -v error -y -f rawvideo -pix_fmt rgb24 -s "$size" -r 60 -i - "$@" \
      -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p \
      -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$to"
  rm -f "$FRAMES"/*.rgb
  echo "$to"
}

trace() { "$PINCHER" "art/$1.png" -o "art/$1.svg" $2; }

case "$1" in
  art)
    [ -d node_modules ] || npm install --no-audit --no-fund
    [ -n "$DRAWN" ] || node art.mjs art
    [ -f ../bench/pictures/valley.png ] || node ../bench/pictures.mjs ../bench/pictures
    cp ../bench/pictures/valley.png art/valley.png
    trace back "-c 24 --speck 40"
    trace palm "-c 12 --speck 40"
    trace finger "-c 12 --speck 40"
    trace letters-wide "-c 2 --size 4000"
    trace letters-tall "-c 2 --size 4000"
    trace paper "-c 8 --size 3000 --speck 3"
    trace valley "-c 96"
    node paint.mjs art
    cp valley-crabhive.jpg art/
    ;;
  build)
    mkdir -p bin
    [ -f package.lock ] || blood pkg lock
    BLOOD_CPU=native blood build ad.main -o bin/ad --opt 3
    ;;
  sound) ./bin/ad sound out ;;
  tall) frames 1080 1920 0 1080 && film 1080 1920 0 1080 out/pincher-tall.mp4 -i out/pincher-sound.wav -c:a aac -b:a 256k -shortest ;;
  wide) frames 1920 1080 0 1080 && film 1920 1080 0 1080 out/pincher-wide.mp4 -i out/pincher-sound.wav -c:a aac -b:a 256k -shortest ;;
  # Six silent seconds: the license, the pen, and the signature held still.
  loop) frames 1280 720 630 990 864 && film 1280 720 630 990 out/pincher-loop.mp4 ;;
  # The name, for link previews.
  still)
    MANY=256 JOBS=1 frames 1280 640 1070 1071
    "$FFMPEG" -v error -y -f rawvideo -pix_fmt rgb24 -s 1280x640 -i "$FRAMES/1070.rgb" -frames:v 1 out/pincher-still.png
    ;;
  *) sed -n '2,12p' "$0" ;;
esac
