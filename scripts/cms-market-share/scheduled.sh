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
# Email: put your address in ~/.config/cms-market-share/notify-email (or set
# CMS_NOTIFY_EMAIL_FILE). The script then mails you, through the Google Workspace CLI
# (gws), when it opens a pull request and when it fails. It stays quiet on days with
# nothing to do. Without the file it sends nothing.
#
# The job uses its own gws login in ~/.config/cms-market-share/gws, with the key in a
# file. The default gws login keeps its key in the macOS keychain, which a launchd or
# SSH session cannot read. Sign in once, in a terminal on the machine itself:
#   GOOGLE_WORKSPACE_CLI_CONFIG_DIR=~/.config/cms-market-share/gws \
#   GOOGLE_WORKSPACE_CLI_KEYRING_BACKEND=file \
#   gws auth login --scopes https://www.googleapis.com/auth/gmail.send
set -euo pipefail

cd "$(dirname "$0")/../.."
KEY="${CMS_BQ_KEY:-$HOME/.config/cms-market-share/key.json}"
DATA=src/data/cms-market-share
# pnpm build rewrites these tracked files. Left changed, they would block the next run.
GENERATED=public/.well-known/agent-skills
EMAIL_FILE="${CMS_NOTIFY_EMAIL_FILE:-$HOME/.config/cms-market-share/notify-email}"
GWS_DIR="${CMS_GWS_DIR:-$HOME/.config/cms-market-share/gws}"
LOG="${CMS_LOG:-$HOME/Library/Logs/cms-market-share-refresh.log}"
STEP="starting"
say() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*"; }

# Sends one email: notify <subject> <body>. Never makes the script fail.
notify() {
    [ -f "$EMAIL_FILE" ] || return 0
    GOOGLE_WORKSPACE_CLI_CONFIG_DIR="$GWS_DIR" GOOGLE_WORKSPACE_CLI_KEYRING_BACKEND=file gws gmail +send --to "$(tr -d '[:space:]' <"$EMAIL_FILE")" --subject "$1" --body "$2" >/dev/null 2>&1 || say "Could not send the email."
}

RESTORE=0
on_exit() {
    local code=$?
    if [ "$RESTORE" = 1 ]; then
        git checkout -q -- "$DATA" 2>/dev/null || true
        git checkout -q -- "$GENERATED" 2>/dev/null || true
        # The checkout was clean at the start, so anything untracked here came from the build.
        git clean -fdq -- "$GENERATED" 2>/dev/null || true
        git checkout -q main 2>/dev/null || true
    fi
    if [ "$code" != 0 ]; then
        say "Failed with exit code $code."
        # The log can hold command output, so the mail names the step and the log file only.
        notify "CMS market share refresh failed" "The scheduled refresh on $(hostname -s) failed while $STEP (exit code $code). The log is $LOG on that machine."
    fi
}
trap on_exit EXIT

if [ ! -f "$KEY" ]; then
    say "No BigQuery key at $KEY. Nothing done."
    exit 0
fi
export GOOGLE_APPLICATION_CREDENTIALS="$KEY"

STEP="checking the checkout for local changes"
if [ -n "$(git status --porcelain)" ]; then
    say "The checkout has local changes. Nothing done."
    exit 1
fi

STEP="updating main"
git checkout -q main
git pull -q --ff-only
STEP="installing dependencies"
pnpm install --frozen-lockfile --silent

STEP="loading the crawl from BigQuery"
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

STEP="building the site"
say "New data for $MONTH. Building."
pnpm build

STEP="opening the pull request"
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
notify "CMS market share data for $MONTH is ready" "The scheduled refresh loaded the $MONTH crawl and the build passed. Review and merge: $PR_URL"
