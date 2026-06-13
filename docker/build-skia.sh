#!/bin/bash

set -e

cd $(dirname ${BASH_SOURCE[0]})

TARGET_VERSION="${SKIA_VERSION:-flutter/3.41}"

docker build -t skia-build . -f Dockerfile --build-arg "SKIA_VERSION=${TARGET_VERSION}"

rm -f ../src/lib/third_party/skia/canvaskit.js ../src/lib/third_party/skia/canvaskit.wasm

# TODO: Setup cache `-v skia-build_deps-cache:/build/deps`
docker run --rm skia-build | base64 -d | tar -xzf - -C ../src/lib/third_party/skia

echo "Build done!"
