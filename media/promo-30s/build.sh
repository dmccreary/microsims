#!/usr/bin/env bash
# Rebuild the 30-second "MicroSims for Education" promo, narrated by Bounce, in two formats:
# portrait (default: YouTube Shorts, TikTok, Reels) and landscape (YouTube, LinkedIn).
# The MP4s go to ~/Movies, never into this repo. See README.md.
#
#   ./build.sh                     both formats, full quality, voice + music
#   ./build.sh --format portrait   only the portrait video (1080x1920, 9:16)
#   ./build.sh --format landscape  only the landscape video (1920x1080, 16:9)
#   ./build.sh --preview           half-size 10 fps check of the whole pipeline
#   ./build.sh --keep              keep the work folder (frames, voice, music)
#
# Steps: 1. Bounce's voice with Kokoro (make_narration.py, the `tts` conda env)
#        2. picture + music with the video-of-kit-generator skill (build_video.sh),
#           which steps Bounce through window.__seek in his render mode
#        3. voice mixed over the music, the music ducking under the voice
#
# Needs, beside this repo: ../bounce-avatar (frame.html with its render mode, tools/make-clip.py).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL="${KIT_VIDEO_SKILL:-$HOME/.claude/skills/video-of-kit-generator}"
CONDA="${CONDA_BASE:-/usr/local/Caskroom/miniforge/base}"
TTS_PY="${TTS_PYTHON:-$CONDA/envs/tts/bin/python}"      # has kokoro
RENDER_BIN="${RENDER_BIN:-$CONDA/envs/mkdocs/bin}"        # python3 with playwright + numpy
OUT_DIR="${VIDEO_OUT_DIR:-$HOME/Movies}"

FORMAT="all"; PREVIEW=0; KEEP=0; PASS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --format) FORMAT="$2"; PASS+=(--format "$2"); shift ;;
    --preview) PREVIEW=1; PASS+=(--preview) ;;
    --keep) KEEP=1 ;;
    -h|--help) sed -n '2,19p' "$0"; exit 0 ;;
    *) echo "unknown option $1"; exit 2 ;;
  esac
  shift
done

WORK="$(mktemp -d "${TMPDIR:-/tmp}/microsims-promo.XXXXXX")"
cleanup() { if [ "$KEEP" = 1 ]; then echo "kept    : $WORK"; else rm -rf "$WORK"; fi; }
trap cleanup EXIT

echo "== 1. Bounce's voice"
"$TTS_PY" "$HERE/make_narration.py" "$WORK" 2> >(grep -v -i warn >&2)
if ! git -C "$HERE" diff --quiet -- narration.js 2>/dev/null; then
  echo "NOTE: narration.js changed (the voice timing moved): check the picture still lines up"
fi

echo "== 2. picture and music"
PATH="$RENDER_BIN:$PATH" "$SKILL/scripts/build_video.sh" "$HERE" --work-dir "$WORK/video" ${PASS[@]+"${PASS[@]}"}

echo "== 3. voice over music"
NAME="$(python3 -I -c 'import json,sys;print(json.load(open(sys.argv[1]))["output"]["name"])' "$HERE/video.json")"
[ "$PREVIEW" = 1 ] && NAME="$NAME-preview"
for F in portrait landscape; do
  [ "$FORMAT" = all ] || [ "$FORMAT" = "$F" ] || continue
  SUF=""; [ "$F" = landscape ] && SUF="-landscape"
  SILENT="$OUT_DIR/$NAME$SUF-silent.mp4"; OUT="$OUT_DIR/$NAME$SUF.mp4"
  [ -f "$SILENT" ] || { echo "missing $SILENT"; exit 1; }
  ffmpeg -nostdin -y -loglevel error -i "$SILENT" -i "$WORK/video/soundtrack.wav" -i "$WORK/narration.wav" \
    -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.25[m];\
[2:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][sc];\
[m][sc]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=400[md];\
[md][v]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$WORK/$F.mp4"
  mv "$WORK/$F.mp4" "$OUT"
  LOUD="$(ffmpeg -nostdin -hide_banner -nostats -i "$OUT" -vn -af "ebur128=peak=true:framelog=quiet" -f null - 2>&1 | sed -n '/Summary/,$p')"
  echo "$F: $OUT  ($(du -h "$OUT" | cut -f1)), $(echo "$LOUD" | awk '/I:/ {print $2" LUFS"; exit}'), true peak $(echo "$LOUD" | awk '/Peak:/ {print $2" dBFS"; exit}')"
done
"$SKILL/scripts/check_no_media_in_repo.sh" "$HERE"
