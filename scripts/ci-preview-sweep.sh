#!/usr/bin/env bash
# Takes closed PRs' previews off gh-pages. The PR preview removes its own folder when a PR closes, but a missed removal
# leaves ~115 MB behind, and at 2.1 GB (Dec 2026) GitHub's Pages builds timed out and the live site stopped updating.
# Only the open PRs' previews stay. Run by review-cleanup.yml's sweep.
#
#   scripts/ci-preview-sweep.sh          remove every pr-preview/pr-<n>/ whose PR isn't open
#   DRY=1 scripts/ci-preview-sweep.sh    say what it would remove, change nothing
set -uo pipefail
. "$(dirname "$0")/ci-lib.sh"

dir="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/gh-pages-sweep"
sparse_clone gh-pages "$dir" || { echo "::error::Couldn't download gh-pages"; exit 1; }
folders=$(git -C "$dir" ls-tree --name-only -d HEAD pr-preview/)

# An empty list would only keep too much, but a failed call must not look like "no PR is open".
open=$(gh pr list --repo "$REPO" --state open --limit 500 --json number --jq '.[].number') \
  || { echo "::error::Couldn't list the open PRs"; exit 1; }

remove=()
while read -r f; do
  n=${f#pr-preview/pr-}
  [[ "$n" =~ ^[0-9]+$ ]] || continue
  grep -qxF "$n" <<< "$open" && continue
  remove+=("$f")
done <<< "$folders"

if [ ${#remove[@]} -eq 0 ]; then echo "Nothing to remove."; exit 0; fi
if [ -n "${DRY:-}" ]; then printf 'Would remove %s\n' "${remove[@]}"; exit 0; fi
cigit -C "$dir" rm -r -q --sparse -- "${remove[@]}"
msg="Remove ${#remove[@]} closed PRs' previews"
cigit -C "$dir" commit -q -m "$msg" -m "$(printf '%s\n' "${remove[@]}")"
push_retry "$dir" gh-pages || { echo "::error::Couldn't push gh-pages"; exit 1; }
echo "$msg"
