#!/bin/bash
# files for a private preview: the build without old font formats and scripts it never asks for
cd "$(dirname "$0")/.." && npm run build >/tmp/hudmeta-build.log 2>&1 || { tail -20 /tmp/hudmeta-build.log; exit 1; }
OUT=${1:-/home/claude/hudmeta-preview}; rm -rf "$OUT" && cp -r dist "$OUT" && cd "$OUT" && find . -name '*.woff' -delete && find . | grep -E 'vietnamese|cyrillic|greek' | xargs -r rm
find . -type f | sed 's|^\./||' | sort > /tmp/hudmeta-files; wc -l < /tmp/hudmeta-files; du -sh .
