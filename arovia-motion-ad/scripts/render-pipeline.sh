#!/usr/bin/env bash
# =============================================================================
# Arovia Studio Motion Ad - FFmpeg Render Pipeline
# =============================================================================
# Multi-format, multi-quality render pipeline for delivery across platforms
# Usage: ./render-pipeline.sh [input_folder] [output_folder]
# =============================================================================

set -euo pipefail

# -----------------------------------------------------------------------------
# CONFIGURATION
# -----------------------------------------------------------------------------
INPUT_DIR="${1:-./input_frames}"
OUTPUT_DIR="${2:-./output}"
PROJECT_NAME="arovia-studio-ad"

# Video specs per platform
declare -A SPECS=(
  ["reel"]="1080x1920:30:15:8M:h264:yuv420p"
  ["shorts"]="1080x1920:60:30:12M:h264:yuv420p"
  ["hero"]="1920x1080:60:20:20M:h264:yuv420p"
  ["web"]="1920x1080:30:30:5M:libvpx-vp9:yuv420p"
  ["lottie"]="1080x1920:30:15:0:png:rgba"
  ["prores"]="1080x1920:60:15:0:prores_ks:yuv422p10le"
)

# Color space & HDR
COLOR_PRIMARY="bt709"
COLOR_TRANS="bt709"
COLOR_MATRIX="bt709"
COLOR_RANGE="tv"

# Audio
AUDIO_SAMPLE_RATE=48000
AUDIO_BITRATE="256k"
AUDIO_CODEC="aac"
LOUDNESS_TARGET="-14"  # LUFS for web (Spotify/YouTube standard)

# -----------------------------------------------------------------------------
# UTILITY FUNCTIONS
# -----------------------------------------------------------------------------
log() { echo -e "\033[1;36m[$(date '+%H:%M:%S')]\033[0m $*"; }
success() { echo -e "\033[1;32m✓\033[0m $*"; }
warn() { echo -e "\033[1;33m⚠\033[0m $*"; }
error() { echo -e "\033[1;31m✗\033[0m $*"; exit 1; }

check_ffmpeg() {
  if ! command -v ffmpeg &> /dev/null; then
    error "ffmpeg not found. Install: brew install ffmpeg (mac) / apt install ffmpeg (linux)"
  fi
  local version=$(ffmpeg -version | head -1)
  log "Using: $version"
}

check_input() {
  if [[ ! -d "$INPUT_DIR" ]]; then
    error "Input directory not found: $INPUT_DIR"
  fi
  local frame_count=$(find "$INPUT_DIR" -type f \( -name "*.png" -o -name "*.jpg" -o -name "*.exr" \) | wc -l)
  if [[ $frame_count -eq 0 ]]; then
    error "No frames found in $INPUT_DIR"
  fi
  log "Found $frame_count frames in $INPUT_DIR"
}

mkdir_p() { mkdir -p "$1"; }

# -----------------------------------------------------------------------------
# FILTER GRAPHS
# -----------------------------------------------------------------------------
# High-quality scaling with Lanczos
SCALE_FILTER="scale=${WIDTH}:${HEIGHT}:flags=lanczos+accurate_rnd+full_chroma_int:param0=3:param1=3"

# Film grain overlay (subtle)
GRAIN_FILTER="noise=alls=12:allf=t+u"

# Color grading LUT application (if .cube file exists)
LUT_FILTER=""
if [[ -f "./assets/grade.cube" ]]; then
  LUT_FILTER="lut3d=./assets/grade.cube,"
fi

# Safe area markers (for Reels/Shorts)
SAFE_AREA_FILTER="drawbox=x=80:y=250:w=920:h=1320:color=white@0.1:t=1,drawbox=x=60:y=200:w=960:h=1520:color=white@0.05:t=1"

# Watermark (if logo exists)
WATERMARK_FILTER=""
if [[ -f "./assets/logo-watermark.png" ]]; then
  WATERMARK_FILTER="movie=./assets/logo-watermark.png[wm];[in][wm]overlay=W-w-40:H-h-40:format=auto,"
fi

# -----------------------------------------------------------------------------
# RENDER FUNCTIONS
# -----------------------------------------------------------------------------
render_format() {
  local name="$1"
  local spec="${SPECS[$name]}"
  IFS=':' read -r RES FPS DUR BITRATE CODEC PIXFMT <<< "$spec"

  IFS='x' read -r WIDTH HEIGHT <<< "$RES"

  local output_file="${OUTPUT_DIR}/${PROJECT_NAME}-${name}.$( [[ "$CODEC" == "libvpx-vp9" ]] && echo "webm" || [[ "$CODEC" == "prores_ks" ]] && echo "mov" || echo "mp4" )"

  log "Rendering: $name (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${BITRATE}, ${CODEC})"

  # Build filter chain
  local vf="fps=${FPS},${SCALE_FILTER}"
  [[ -n "$LUT_FILTER" ]] && vf="${vf},${LUT_FILTER}"
  [[ "$name" == "reel" || "$name" == "shorts" ]] && vf="${vf},${SAFE_AREA_FILTER}"
  [[ -n "$WATERMARK_FILTER" ]] && vf="${vf},${WATERMARK_FILTER}"
  vf="${vf},format=${PIXFMT}"

  # Input pattern detection
  local input_pattern
  if ls "${INPUT_DIR}"/frame_*.png 2>/dev/null | head -1 | grep -q "frame_"; then
    input_pattern="${INPUT_DIR}/frame_%04d.png"
  elif ls "${INPUT_DIR}"/*.png 2>/dev/null | head -1 | grep -q "[0-9]"; then
    input_pattern="${INPUT_DIR}/%04d.png"
  else
    input_pattern="${INPUT_DIR}/*.png"
  fi

  # Codec-specific args
  local codec_args=()
  case "$CODEC" in
    h264)
      codec_args=(
        -c:v libx264
        -preset slow
        -profile:v high
        -level 4.2
        -crf 18
        -maxrate "${BITRATE}"
        -bufsize "$(echo $BITRATE | sed 's/M/000k/')"
        -x264-params "colorprim=${COLOR_PRIMARY}:transfer=${COLOR_TRANS}:colormatrix=${COLOR_MATRIX}:range=${COLOR_RANGE}"
        -movflags +faststart
      )
      ;;
    libvpx-vp9)
      codec_args=(
        -c:v libvpx-vp9
        -b:v "${BITRATE}"
        -crf 25
        -speed 2
        -tile-columns 2
        -frame-parallel 1
        -auto-alt-ref 1
        -lag-in-frames 25
      )
      ;;
    prores_ks)
      codec_args=(
        -c:v prores_ks
        -profile:v 3  # 422 HQ
        -vendor ap10
        -pix_fmt yuv422p10le
      )
      ;;
    png)
      codec_args=(-c:v png -pix_fmt rgba)
      ;;
  esac

  # Audio args (if audio file exists)
  local audio_args=()
  if [[ -f "./assets/audio-final.wav" ]]; then
    audio_args=(
      -i "./assets/audio-final.wav"
      -c:a "$AUDIO_CODEC"
      -b:a "$AUDIO_BITRATE"
      -ar "$AUDIO_SAMPLE_RATE"
      -af "loudnorm=I=${LOUDNESS_TARGET}:TP=-1:LRA=11:print_format=summary"
    )
  fi

  # Duration limiting
  local duration_args=(-t "$DUR")

  # Run FFmpeg
  ffmpeg -y \
    -hide_banner \
    -loglevel info \
    -framerate "$FPS" \
    -i "$input_pattern" \
    "${audio_args[@]}" \
    -vf "$vf" \
    "${codec_args[@]}" \
    "${duration_args[@]}" \
    "$output_file"

  success "Created: $output_file ($(du -h "$output_file" | cut -f1))"
}

render_all() {
  log "Starting multi-format render pipeline..."
  mkdir_p "$OUTPUT_DIR"

  for format in "${!SPECS[@]}"; do
    render_format "$format"
  done

  # Generate thumbnail
  log "Generating thumbnail..."
  ffmpeg -y -hide_banner -loglevel error \
    -i "${INPUT_DIR}/frame_0001.png" \
    -vf "scale=1280:720:flags=lanczos" \
    "${OUTPUT_DIR}/${PROJECT_NAME}-thumb.jpg"

  # Generate WebP sequence for web fallback
  log "Generating WebP sequence..."
  mkdir_p "${OUTPUT_DIR}/webp"
  ffmpeg -y -hide_banner -loglevel error \
    -i "${INPUT_DIR}/frame_%04d.png" \
    -vf "fps=30,scale=1080:1920:flags=lanczos" \
    -c:v libwebp -lossless 0 -quality 85 -loop 0 \
    "${OUTPUT_DIR}/webp/${PROJECT_NAME}-%04d.webp"

  success "All renders complete! Output: $OUTPUT_DIR"
}

# -----------------------------------------------------------------------------
# EXPORT FUNCTIONS FOR COMPOSITING
# -----------------------------------------------------------------------------
export_prores_master() {
  log "Exporting ProRes 422 HQ Master..."
  render_format "prores"
}

export_lottie_frames() {
  log "Exporting PNG sequence for Lottie/Bodymovin..."
  mkdir_p "${OUTPUT_DIR}/lottie-frames"
  ffmpeg -y -hide_banner -loglevel error \
    -i "${INPUT_DIR}/frame_%04d.png" \
    -vf "fps=30,scale=1080:1920:flags=lanczos" \
    -c:v png -pix_fmt rgba \
    "${OUTPUT_DIR}/lottie-frames/frame_%04d.png"
}

# -----------------------------------------------------------------------------
# QUALITY CHECKS
# -----------------------------------------------------------------------------
verify_outputs() {
  log "Verifying outputs..."
  for format in "${!SPECS[@]}"; do
    local spec="${SPECS[$format]}"
    IFS=':' read -r RES FPS DUR BITRATE CODEC PIXFMT <<< "$spec"
    local ext="mp4"
    [[ "$CODEC" == "libvpx-vp9" ]] && ext="webm"
    [[ "$CODEC" == "prores_ks" ]] && ext="mov"
    [[ "$CODEC" == "png" ]] && ext="png"

    local file="${OUTPUT_DIR}/${PROJECT_NAME}-${format}.${ext}"
    if [[ -f "$file" ]]; then
      local info=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,codec_name,bit_rate -of csv=p=0 "$file")
      log "  $format: $info"
    else
      warn "  $format: MISSING"
    fi
  done
}

# -----------------------------------------------------------------------------
# MAIN
# -----------------------------------------------------------------------------
main() {
  log "=== Arovia Studio Ad Render Pipeline ==="
  check_ffmpeg
  check_input

  case "${1:-all}" in
    all) render_all ;;
    reel|shorts|hero|web|lottie|prores) render_format "$1" ;;
    verify) verify_outputs ;;
    prores-master) export_prores_master ;;
    lottie-frames) export_lottie_frames ;;
    *)
      echo "Usage: $0 [all|reel|shorts|hero|web|lottie|prores|verify|prores-master|lottie-frames] [input_dir] [output_dir]"
      echo ""
      echo "Formats:"
      for f in "${!SPECS[@]}"; do
        echo "  $f: ${SPECS[$f]}"
      done
      exit 1
      ;;
  esac
}

main "$@"