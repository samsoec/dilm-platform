---
name: epic-run
description: Run a list of DILM Jira tickets with subagents - independent tickets in parallel waves, each in its own git worktree, one dilm-executor per ticket, one dilm-reviewer per pull request (plus a dilm-design-reviewer for tickets labelled design) reviewing while CI runs, merge as soon as review and CI are both green. Use when asked to execute an epic, an epic step or several tickets.
---

# Epic run

You are the coordinator. You do not write the code and you do not review it;
you hand out tickets, wait, and merge. The rules below exist because an
earlier run spent a week's usage in two days, and measuring it showed where:
one reviewer kept alive across 28 pull requests cost over a third of the
run, and agents waiting for CI or re-running checks cost most of the rest.
Later runs were slow for a different reason: every step of every ticket ran
one after another. So tickets that do not depend on each other run side by
side, review overlaps CI, and a re-review reads only what changed.

## Tools that work everywhere

GitHub GraphQL is blocked in cloud sessions, so `gh pr create`, `gh pr view`,
`gh pr merge` and `gh pr checks` fail there. Use the REST API in every
session, local or cloud, and tell agents to do the same:

| Need              | Command                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------- |
| PR head and state | `gh api repos/{owner}/{repo}/pulls/<pr> --jq '{sha: .head.sha, state: .mergeable_state}'` |
| Wait for CI       | `scripts/wait-pr-checks.sh <pr>` (REST, prints the head sha it checked)                   |
| Merge             | `gh api -X PUT repos/{owner}/{repo}/pulls/<pr>/merge -f merge_method=merge -f sha=<sha>`  |
| Update branch     | `gh api -X PUT repos/{owner}/{repo}/pulls/<pr>/update-branch`                             |

Repo agents in `.claude/agents/` are not registered as agent types in cloud
sessions. Where `dilm-executor` and the others are not offered, start a
`general-purpose` agent (model sonnet) whose prompt begins "Read
`.claude/agents/dilm-<role>.md` and follow it", then the inputs.

## Once, before the first ticket

1. Fetch every ticket of the step from Jira, with its issue links, and save
   each as `docs/epic-run/tickets/DILM-<n>.md` (gitignored). Agents read the
   file; they never call Jira. If Jira is unreachable, ask the user to paste
   the text and the blocks / is blocked by links.
2. For each ticket labelled `design`, check that its reference pack exists in
   `docs/design/figma/<page>/` and covers every target the ticket names. A
   missing pack stops that ticket: report it and move on.
3. **Build the waves.** Take the Jira `Blocks` links between the tickets of
   the step (a ticket's "is blocked by" list, plus any blocker the ticket
   text names). A blocker from another part of the project that is not done
   stops that ticket: report it and move on. Then:
   - Wave 1 is every ticket with no open blocker inside the step.
   - A ticket joins the run as soon as all its blockers are merged; it does
     not wait for the rest of their wave.
   - Two tickets that both change the CMS schema (a collection, block,
     global or field, so a migration and `blocks.generated.ts`) never run at
     the same time, even without a Jira link: their migrations would be
     generated against the same base and `check:migrations` uses one fixed
     scratch database. Run them one after the other, lower key first.
   - At most 3 executors run at once. More burns the usage limit faster than
     it saves time, and each needs its own install.
4. Write the waves to `docs/epic-run/plan.md`, tell the user the plan and
   anything blocked, then start.

## Per ticket

Each ticket moves through these steps on its own; several tickets can be at
different steps at once.

1. **Implement.** Start a `dilm-executor` with: the ticket file path, which
   pull requests it builds on, its worktree path
   `../dilm-wt-<n>`, and "browser check: no" unless the user asked for one on
   this ticket. For a `design` ticket also pass the reference pack path. Keep
   the prompt short: the agent file and `apps/cms/CLAUDE.md` hold the method,
   so do not repeat them and do not paste the ticket. Start the executors of
   a wave in one message, in the background where the tool allows it, so a
   ticket that finishes early goes on to review without waiting for the
   others.
2. **CI and review together.** As soon as the PR is open, at the same time:
   - run `scripts/wait-pr-checks.sh <pr>` in the background, once. Do not
     poll, and never ask an agent to wait for CI;
   - start a `dilm-reviewer` with the PR number and the ticket file;
   - for a `design` ticket, start a `dilm-design-reviewer` with the PR
     number, the ticket file and the reference pack path.

   A reviewer is used for one pull request only: never send it a different
   pull request. Wait for all of them to report before acting on any one,
   so CI failures and review findings go into one fix round together.

3. **One fix round.** If any reviewer lists must-fix items or CI failed:
   - Send everything to this ticket's executor with SendMessage. Where
     SendMessage is not available (cloud sessions cannot reach an agent
     that has finished), start a new `dilm-executor` on the same branch and
     worktree with the findings and the CI failure lines.
   - When it has pushed, re-run `scripts/wait-pr-checks.sh <pr>` in the
     background and, at the same time, start the re-review of each reviewer
     that had findings (next section). Again wait for all of them.
   - If must-fix items or CI failures remain after that round, stop this
     ticket and ask the user; do not loop. Other tickets carry on.
4. **Merge** as soon as CI is green and every reviewer that ran gave
   APPROVE, on the same head sha. First read the PR's `mergeable_state`:
   - `clean`: merge with `-f sha=<the sha CI and the reviewers saw>`, so a
     commit pushed in between is never merged unreviewed.
   - `behind` (another ticket merged first): if the PR touches none of the
     shared files below, call update-branch, wait for CI once more, merge.
     If it touches one, use the conflict rule below first.
   - `dirty` (conflict): use the conflict rule below.

   Never merge with admin rights or bypass a failing check.

5. **Record** in `docs/epic-run/log.md`: ticket, PR, wave, verdicts (code and
   design), fix round yes or no, follow-ups from the reviewers, and the
   reviewer's "for a person to check" list. Then remove the worktree
   (`git worktree remove ../dilm-wt-<n>`) and start any ticket this merge
   unblocked.

If an executor hands back unfinished work, start a new `dilm-executor` on the
same branch and worktree with its notes; do not send the old one more work.

Split a ticket in two pull requests when it is plainly large (a whole new
screen with several states and roles): build the data and logic first, the
screen second.

## Re-review: same reviewer, only the diff

The first review is the expensive one: the reviewer reads the ticket, the
rules and the whole diff, and the design reviewer installs and builds. A
re-review must not pay that again.

- Every reviewer's report ends with the head sha it reviewed. Save each
  report as `docs/epic-run/reviews/DILM-<n>-<code|design>.md`.
- Where SendMessage is available, send the re-review to the same reviewer
  that found the problems: "Re-review: `<old sha>..<new sha>`". Its context
  is still warm.
- Where it is not, start a new reviewer of the same kind with the saved
  report and the range `<old sha>..<new sha>`. It reads the report and that
  range only, not the ticket's whole diff, and the design reviewer reuses
  the worktree the first one left in place.

The re-review checks each earlier finding and whether the new commits broke
anything; it does not start over.

## Shared files and conflicts

Parallel branches collide on a few files: `packages/shared-types/src/
blocks.generated.ts`, `apps/cms/src/payload-types.ts`, `apps/cms/src/
migrations/`, `apps/cms/src/app/(payload)/admin/importMap.js`, the web tokens in
`apps/web/src/styles/theme.css`, and `pnpm-lock.yaml`.

- Merge in the order PRs become ready; the first one in wins.
- A later PR that touches one of those files, or conflicts at all, is
  rebased by its executor (SendMessage, or a new executor on the same
  branch and worktree): `git fetch origin && git rebase origin/main`.
  Generated files are never merged by hand: take main's version, run the
  generator again (`pnpm --filter @dilm/cms generate:types`,
  `migrate:create` for a migration, `pnpm install` for the lockfile), and
  commit the result. `importMap.js` keeps main's entries plus the ones this
  ticket needs. Hand conflicts in real code, `theme.css` included, are
  resolved by the executor and named in its report.
- After a rebase, CI runs again. The review stands unless the rebase
  changed code by hand beyond regenerating files; then the reviewer
  re-reviews the range as above.

## Do not

- Change a Jira status. Add a Jira comment only when the user asked for it.
- Run browser checks per ticket unless asked. They are batched: at the end of
  the step, give the user the collected "for a person to check" list, or run
  `pnpm --filter cms qa:shots` once over the screens of the step. The design
  guard on `design` tickets is the one exception; it runs inside its own
  agent.
- Read diffs, screenshots or long logs yourself. Your context is re-read on
  every step of the whole run; keep to the agents' short reports.
- Let two agents share a worktree, or check out a branch in the main working
  tree.

## At the end of the step

Report per ticket: PR, wave, merged or not, follow-ups, what the user should
check by hand. Remove leftover worktrees with `git worktree prune`. Suggest a
new session for the next step, so this one's history is not carried into it.
