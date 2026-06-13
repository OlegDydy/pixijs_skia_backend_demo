FROM node:krypton-slim

ARG SKIA_VERSION="flutter/3.41"

RUN apt-get update && apt-get install -y \
    git \
    git-lfs \
    make \
    build-essential \
    python3 \
    zip \
    unzip \
    perl \
    curl \
    && git lfs install

WORKDIR /build
RUN git clone -b "$SKIA_VERSION" 'https://github.com/google/skia.git'

# VOLUME /build/skia/third_party/externals
RUN cd /build/skia && \
    tools/git-sync-deps

COPY patches/add_pdf_backend.patch patches/build.sh /build/
RUN chmod +X /build/build.sh

CMD [ "bash", "/build/build.sh" ]
