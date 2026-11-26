#!/usr/bin/env bash
# Converts every app screenshot (screenshot-N.* from the stores, screen-N.* from emulator captures)
# into assets/apps/<slug>-N.webp, 720 px wide, and prints "<slug> [[w,h],...]" for the data file's `shots`.
set -euo pipefail

src=${1:?usage: build-assets.sh <assets-dir-with-one-folder-per-slug>}
out="$(dirname "$0")/../assets/apps"
mkdir -p "$out"

for dir in "$src"/*/; do
  slug=$(basename "$dir")
  sizes=()
  n=0
  for shot in $(ls "$dir" | grep -E '^(screenshot|screen)-[0-9]+\.(png|jpe?g|webp)$' | sort -t- -k2 -n); do
    n=$((n + 1))
    cwebp -quiet -q 80 -resize 720 0 "$dir$shot" -o "$out/$slug-$n.webp"
    sizes+=("$(sips -g pixelWidth -g pixelHeight "$out/$slug-$n.webp" | awk '/pixel/ {printf "%s,", $2}' | sed 's/,$//')")
  done
  [ "$n" -gt 0 ] || continue
  echo "$slug [$(printf '[%s],' "${sizes[@]}" | sed 's/,$//')]"
done
