#!/bin/bash

# cd /build/skia >&2 && \
#   ln -s /build/deps /build/skia/third_party/externals >&2 && \
# 	tools/git-sync-deps >&2

cd /build/skia/modules/canvaskit >&2 && \
	git apply /build/add_pdf_backend.patch >&2 && \
	make release_pdf >&2 && \
	tar -czf - -C /build/skia/modules/canvaskit/build . | base64 -w 0
