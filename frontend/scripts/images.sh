#!/bin/sh
# Builds the webp files the app ships from the full-size exports in art/.
# Needs cwebp (brew install webp). Run with: npm run images
set -eu
cd "$(dirname "$0")/.."

encode() {
  source=$1
  target=$2
  shift 2
  cwebp -quiet -q 90 -m 6 -alpha_q 100 "$@" "art/$source" -o "src/$target"
}

# Only the two corners of the island that are ever on screen ship; the
# crop boxes match their placement in home-scene.tsx.
encode home/island.webp features/home/assets/island-edge.webp -crop 0 1101 1004 699
encode home/island.webp features/home/assets/island-corner.webp -crop 1465 0 1415 799
