#!/bin/bash
# Scheduled refresh of the CMS market share report. Meant to run daily from launchd.
# It does nothing until a new, finished crawl is waiting. Then it loads the crawl,
# rewrites the JSON files, builds the site as a check, and opens a pull request.
# It never pushes to main.
#
# Needs: node, pnpm, git, gh and gcloud on the PATH, and a service account key with
# BigQuery access. The key path defaults to ~/.config/cms-market-share/key.json;
# set CMS_BQ_KEY to change it.
#
# Slack: put an incoming webhook URL in ~/.config/cms-market-share/slack-url (or set
# CMS_SLACK_URL_FILE). The script then posts when it opens a pull request and when
# it fails. It stays quiet on days with nothing to do. Without the file it posts nothing.
set -euo pipefail

cd "$(dirname "$0")/../.."
KEY="${CMS_BQ_KEY:-$HOME/.config/cms-market-share/key.json}"
DATA=src/data/cms-market-share
SLACK_URL_FILE="${CMS_SLACK_URL_FILE:-$HOME/.config/cms-market-share/slack-url}"
LOG="${CMS_LOG:-$HOME/Library/Logs/cms-market-share-refresh.log}"
say() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*"; }

# Posts one message to Slack. Never makes the script fail.
notify() {
    [ -f "$SLACK_URL_FILE" ] || return 0
    local payload
    payload=$(node -e 'process.stdout.write(JSON.stringify({ text: process.argv[1] }))' "$1") || return 0
    curl -sS -m 20 -o /dev/null -H 'Content-Type: application/json' --data "$payload" "$(tr -d '[:space:]' <"$SLACK_URL_FILE")" || say "Could not post to Slack."
}

RESTORE=0
on_exit() {
    local code=$?
    if [ "$RESTORE" = 1 ]; then
        git checkout -q -- "$DATA" 2>/dev/null || true
        git checkout -q main 2>/dev/null || true
    fi
    if [ "$code" != 0 ]; then
        say "Failed with exit code $code."
        notify "CMS market share refresh failed on $(hostname -s) (exit code $code). Last lines of $LOG:
$(tail -n 6 "$LOG" 2>/dev/null || true)"
    fi
}
trap on_exit EXIT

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
RESTORE=1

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
PR_URL=$(gh pr create --base main --head "$BRANCH" \
    --title "Refresh CMS market share data for $MONTH" \
    --body "Scheduled refresh from the HTTP Archive crawl of $MONTH. The build passed. Check the numbers on the preview deploy before merging; a detection change upstream can move them a lot.")
git checkout -q main
git branch -q -D "$BRANCH"
say "Pull request opened for $MONTH: $PR_URL"
notify "CMS market share data for $MONTH is ready. The build passed. Review and merge: $PR_URL"
