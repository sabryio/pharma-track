#!/bin/sh
# Fetches the Tahoma-metric face the screenshot harness uses.
#
# The app's CSS names Tahoma, which is what the target Windows machines have.
# A Linux render machine has no Tahoma, so the harness loads Wine's
# metric-compatible clone (LGPL) from the Wine source tree. It is not committed
# to this repository: fetch it when you need to render.
set -eu
here=$(dirname "$0")
mkdir -p "$here/fonts"
curl -sSL -o "$here/fonts/tahoma.ttf" \
  https://raw.githubusercontent.com/wine-mirror/wine/master/fonts/tahoma.ttf
echo "wrote $here/fonts/tahoma.ttf"
