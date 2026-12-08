#!/bin/sh
# Transcodes a diary video clip into a guest's folder as a web-sized H.264
# MP4 and prints the markdown path to paste into the entry.
#
#   scripts/prep-video.sh tiny ~/Downloads/IMG_1234.mov zoomies
#   → ./tiny/tiny-zoomies.mp4
#
# Diary clips never display wider than ~1160px, so 1280px on the long side
# plus a fairly aggressive CRF keeps them watchable while stopping a phone's
# default export bloating the repo. Requires ffmpeg (brew install ffmpeg-full).
set -eu

if [ $# -ne 3 ]; then
  echo "usage: scripts/prep-video.sh <guest> <source-video> <slug>" >&2
  exit 1
fi

guest=$1 src=$2 slug=$3
root=$(cd "$(dirname "$0")/.." && pwd)
dir="$root/src/content/guests/$guest"
out="$dir/$guest-$slug.mp4"

# Homebrew's plain ffmpeg lacks zscale, needed for HDR clips. ffmpeg-full has it
# but isn't linked onto PATH. Linux (the admin-video Action) has it built in.
ffmpeg=/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg
[ -x "$ffmpeg" ] || ffmpeg=ffmpeg
command -v "$ffmpeg" >/dev/null || { echo "ffmpeg not found — brew install ffmpeg-full" >&2; exit 1; }
command -v ffprobe >/dev/null || { echo "ffprobe not found — brew install ffmpeg" >&2; exit 1; }
[ -f "$root/src/content/guests/$guest.md" ] || { echo "no guest \"$guest\" in src/content/guests/" >&2; exit 1; }
[ -f "$src" ] || { echo "no file at $src" >&2; exit 1; }
case "$src" in
  *.mp4|*.MP4|*.mov|*.MOV) ;;
  *) echo "source must be an .mp4 or .mov video, got $src" >&2; exit 1 ;;
esac
[ -e "$out" ] && { echo "$out already exists — pick another slug" >&2; exit 1; }

# Output is always 8-bit H.264, which every browser plays. iPhones record 10-bit
# HDR by default, and just dropping to 8-bit leaves it washed out, so HDR clips
# (HLG or PQ) are tone-mapped down to normal BT.709 colour.
filters="scale='min(1280,iw)':-2"
transfer=$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of default=noprint_wrappers=1:nokey=1 "$src")
case "$transfer" in
  arib-std-b67|smpte2084)
    "$ffmpeg" -hide_banner -filters 2>/dev/null | grep -q ' zscale ' ||
      { echo "HDR clip needs ffmpeg with zscale — brew install ffmpeg-full" >&2; exit 1; }
    filters="$filters,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv"
    ;;
esac

mkdir -p "$dir"
"$ffmpeg" -loglevel error -i "$src" \
  -c:v libx264 -crf 28 -preset veryfast -vf "$filters,format=yuv420p" \
  -c:a aac -b:a 128k -movflags +faststart \
  "$out"
size_kb=$(du -k "$out" | cut -f1)
if [ "$size_kb" -gt 20480 ]; then
  echo "warning: $out is ${size_kb}KB even after compression — consider trimming it" >&2
fi

# The site can't run ffprobe at Vercel build time, so the actual encoded
# dimensions (portrait clips included) are captured here as a sidecar file
# and read back in as plain JSON when sizing the diary card.
width=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of default=noprint_wrappers=1:nokey=1 "$out")
height=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of default=noprint_wrappers=1:nokey=1 "$out")
printf '{"width":%s,"height":%s}\n' "$width" "$height" > "$out.json"

# Mobile Safari only fetches a clip's metadata, never a frame, so a
# posterless <video> sits there as an empty grey box until it's tapped. A
# still of the first frame, saved as a second sidecar, gives every browser
# something to show — and means the clip itself stays undownloaded until
# someone actually presses play.
"$ffmpeg" -loglevel error -i "$out" -frames:v 1 -q:v 4 "$out.jpg"

echo "./$guest/$guest-$slug.mp4 (${size_kb}KB)"
