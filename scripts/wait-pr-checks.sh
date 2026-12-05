#!/bin/sh
set -eu

usage() {
  cat <<'USAGE'
Usage: scripts/wait-pr-checks.sh <pr-number> [<sha>]

Waits until every CI check on the pull request's head commit (or on <sha>,
when given) has finished, then prints one line per check and the sha it
checked, and exits 0 when all of them succeeded (or were skipped) and 1 when
any failed. It replaces `gh pr checks --watch`, which hangs here, and asking
for the status again and again by hand.

It reads check runs and commit statuses over the GitHub REST API only,
because GraphQL (`gh pr view`, `gh pr checks`) is blocked in cloud sessions.
The head sha is read once at the start: a push after that is not followed,
so start the script again after each push. Merge with that same sha
(`-f sha=<sha>`) so nothing unchecked is merged.

Start it once and let it run: an agent should launch it in the background and
read the result when it exits, not poll it. It prints nothing while waiting.

Environment: WAIT_INTERVAL is the pause between looks in seconds (default
20), WAIT_TIMEOUT the longest it waits in seconds (default 1800, after which
it exits 2). Needs the GitHub CLI, signed in, run inside the repository.
USAGE
}

case "${1:-}" in
  "" | -h | --help)
    usage
    [ -n "${1:-}" ] && exit 0
    exit 2
    ;;
esac

PR="$1"
INTERVAL="${WAIT_INTERVAL:-20}"
TIMEOUT="${WAIT_TIMEOUT:-1800}"
SHA="${2:-$(gh api "repos/{owner}/{repo}/pulls/$PR" --jq .head.sha)}"
RUNS_QUERY='.check_runs[] | [.name, (if .status == "completed" then "COMPLETED" else "PENDING" end), ((.conclusion // "") | ascii_upcase)] | @tsv'
STATUS_QUERY='.statuses[] | [.context, (if .state == "pending" then "PENDING" else "COMPLETED" end), (.state | ascii_upcase)] | @tsv'
WAITED=0

while :; do
  RUNS=$(gh api "repos/{owner}/{repo}/commits/$SHA/check-runs?per_page=100" --jq "$RUNS_QUERY")
  STATUSES=$(gh api "repos/{owner}/{repo}/commits/$SHA/status?per_page=100" --jq "$STATUS_QUERY")
  ROWS=$(printf '%s\n%s\n' "$RUNS" "$STATUSES" | sed '/^$/d')
  if [ -n "$ROWS" ] && ! printf '%s\n' "$ROWS" | awk -F '\t' '$2 != "COMPLETED" { found = 1 } END { exit !found }'; then
    break
  fi
  if [ "$WAITED" -ge "$TIMEOUT" ]; then
    echo "Checks on PR #$PR ($SHA) had not finished after ${TIMEOUT}s." >&2
    printf '%s\n' "$ROWS" >&2
    exit 2
  fi
  sleep "$INTERVAL"
  WAITED=$((WAITED + INTERVAL))
done

printf '%s\n' "$ROWS" | awk -F '\t' '{ printf "%-10s %s\n", $3, $1 }'
if printf '%s\n' "$ROWS" | awk -F '\t' '$3 != "SUCCESS" && $3 != "SKIPPED" && $3 != "NEUTRAL" { bad = 1 } END { exit !bad }'; then
  echo "PR #$PR ($SHA): checks failed."
  exit 1
fi
echo "PR #$PR ($SHA): all checks passed."
