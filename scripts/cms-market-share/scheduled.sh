#!/bin/bash
# Scheduled refresh of the CMS market share report. Meant to run daily from launchd.
# It does nothing until a new, finished crawl is waiting. Then it loads the crawl,
# rewrites the JSON files, builds the site as a check, and opens a pull request.
# It never pushes to main.
#
# Needs: node, pnpm, git, gh and gcloud on the PATH, and a service account key with
# BigQuery access. The key path defaults to ~/.config/cms-market-share/key.json;
# set CMS_BQ_KEY to change it.
set -euo pipefail

cd "$(dirname "$0")/../.."
KEY="${CMS_BQ_KEY:-$HOME/.config/cms-market-share/key.json}"
DATA=src/data/cms-market-share
say() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*"; }

if [ ! -f "$KEY" ]; then
    say "No BigQuery key at $KEY. Nothing done."
    exit 0
fi
export GOOGLE_APPLICATION_CREDENTIALS="$KEY"

if [ -n "$(git status --porcelain)" ]; then
    say "The checkout has local changes. Nothing done."
    exit 1
fi

git checkout -q main
git pull -q --ff-only
pnpm install --frozen-lockfile --silent

node scripts/cms-market-share/refresh.mjs --if-new

if git diff --quiet -- "$DATA"; then
    say "No new data."
    exit 0
fi

MONTH=$(node -p "require('./$DATA/platforms.json').latest")
BRANCH="cms-refresh-$MONTH"
restore() { git checkout -q -- "$DATA" 2>/dev/null || true; git checkout -q main 2>/dev/null || true; }
trap restore EXIT

if git ls-remote --exit-code --heads origin "$BRANCH" >/dev/null 2>&1; then
    say "Branch $BRANCH already exists on GitHub. Nothing done."
    exit 0
fi

say "New data for $MONTH. Building."
pnpm build

git checkout -q -b "$BRANCH"
git add -- "$DATA"
git commit -q -m "Refresh CMS market share data for $MONTH"
git push -q -u origin "$BRANCH"
gh pr create --base main --head "$BRANCH" \
    --title "Refresh CMS market share data for $MONTH" \
    --body "Scheduled refresh from the HTTP Archive crawl of $MONTH. The build passed. Check the numbers on the preview deploy before merging; a detection change upstream can move them a lot."
git checkout -q main
git branch -q -D "$BRANCH"
say "Pull request opened for $MONTH."
