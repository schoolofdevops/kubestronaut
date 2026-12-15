#!/usr/bin/env bash
# Publish the landing build to the root of the gh-pages branch of a remote, keeping course folders.
#   scripts/publish-to-branch.sh <build-dir> <remote-url>
# The deploy workflow calls this with the repo's own URL and GITHUB_TOKEN. Tests call it with a local bare repo.
# Course repos push to the same branch at the same time, so a failed push starts again from a fresh clone.
set -euo pipefail
BUILD=$(cd "${1:?build dir}" && pwd)
REMOTE=${2:?remote url}
HERE=$(cd "$(dirname "$0")" && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

for attempt in 1 2 3 4 5; do
  rm -rf "$WORK/pages"
  if git ls-remote --exit-code --heads "$REMOTE" gh-pages >/dev/null 2>&1; then
    git clone --quiet --depth 1 --branch gh-pages "$REMOTE" "$WORK/pages"
  else
    mkdir "$WORK/pages"
    git -C "$WORK/pages" init --quiet -b gh-pages
    git -C "$WORK/pages" remote add origin "$REMOTE"
  fi
  # deletes only the files the last landing run wrote; refuses to touch course folders
  node "$HERE/publish-landing.mjs" "$BUILD" "$WORK/pages"
  git -C "$WORK/pages" add -A
  if git -C "$WORK/pages" diff --cached --quiet; then
    echo "gh-pages already has this landing build"
    exit 0
  fi
  git -C "$WORK/pages" -c user.name="${GIT_AUTHOR_NAME:-github-actions[bot]}" -c user.email="${GIT_AUTHOR_EMAIL:-41898282+github-actions[bot]@users.noreply.github.com}" \
    commit --quiet -m "Publish landing site ${GITHUB_SHA:-local}"
  if git -C "$WORK/pages" push --quiet origin HEAD:gh-pages; then
    echo "pushed to gh-pages (attempt $attempt)"
    exit 0
  fi
  echo "push failed (attempt $attempt), trying again from a fresh clone"
  sleep $((attempt * 3))
done
echo "could not push to gh-pages" >&2
exit 1
