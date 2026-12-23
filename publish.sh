#!/bin/sh
set -eu
git fetch origin main gh-pages
source=$(git rev-parse origin/main)
parent=$(git rev-parse origin/gh-pages)
tree=$(git rev-parse "$source:docs")
if [ "$tree" = "$(git rev-parse "$parent^{tree}")" ]; then
  echo "Pages is up to date"
  exit 0
fi
build=$(git commit-tree "$tree" -p "$parent" -m "Publish docs from $source")
git push origin "$build:refs/heads/gh-pages"
