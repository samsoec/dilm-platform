# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`dilm-platform` (DIL-WEB-2026): a pnpm monorepo for the corporate web platform
serving three DIL Group tenants from one deployment — `indonesianacidsindustry.com`,
`duniakimiautama.com`, `likutelaga.com`.

The repo is early: `infra/` is a real SST app with only stages and region wired
up. The workspace skeleton exists — `packages/config` (shared tsconfig/eslint/
tailwind bases), `packages/shared-types` (CV queue message contract),
`packages/runtime-config` and a placeholder `apps/web`. `apps/cms` is a
Payload 3 app on Next.js 16 that runs locally against the Docker Postgres, with
only a minimal `users` and `media` collection so far; it is not deployed yet.
`TODO(DILM…)` markers in [infra/sst.config.ts](infra/sst.config.ts), the
placeholder packages and the workflows mark where the remaining work lands.

## Commands

```bash
nvm use && corepack enable && pnpm install   # first run

pnpm lint                                    # eslint across the whole workspace
pnpm typecheck                               # tsc --noEmit at the root
pnpm test                                    # vitest, one project per package
pnpm format                                  # prettier --write .
pnpm verify                                  # format check + lint + typecheck + test, short output
scripts/verify.sh <test file>                # just those tests, while working
pnpm --filter infra exec sst install --stage staging   # regenerate .sst/ types first — see below
pnpm diff --stage staging                    # preview infra changes
pnpm deploy:dev                              # sst deploy --stage dev
pnpm --filter infra dev                      # sst dev
docker compose up -d && pnpm --filter cms dev   # Payload admin on :3000/admin
pnpm --filter cms migrate:create <name>      # after any collection change; commit the output
pnpm --filter cms migrate                    # apply pending migrations
pnpm --filter cms check:migrations           # apply, roll back, re-apply, in sync: on a scratch database
pnpm --filter cms qa:shots --path /admin/... # screenshots per QA role, width and theme
scripts/wait-pr-checks.sh <pr>               # wait for CI once; never poll by hand
```

ESLint and Prettier are shared from `packages/config`; the root `lint`,
`typecheck` and `test` scripts cover every package and are what CI calls. A
Husky `pre-commit` hook runs `lint-staged` over staged files.

`.sst/` and `sst-env.d.ts` are gitignored, so `pnpm typecheck` fails on a fresh
checkout until `sst install` has generated `platform/config.d.ts` — that is why
CI runs the install step before typechecking.

`apps/cms` is excluded from the root `tsconfig.json` (it needs JSX, DOM libs
and the `@payload-config` path alias), so the root `typecheck` script chains
into `pnpm --filter @dilm/cms typecheck`. Workspace packages use
extensionless relative imports because Turbopack can't resolve `./x.js` to
`x.ts`.

## Hard constraints

- **Region is `ap-southeast-3` (Jakarta), always.** UU PDP data residency
  (Backend Spec §3.7). It is hardcoded in `sst.config.ts`, the bootstrap script
  and every workflow.
- **Always pass an explicit `--stage`.** `sst.config.ts` rejects any stage
  outside `dev | staging | production` on purpose: SST otherwise defaults to
  your local username and would strew resources through the shared account.
- **One AWS account holds all three stages**, isolated only by SST's
  `dilm-<stage>-<resource>` prefixing — not by AWS Organizations. `production`
  is `protect: true` and `removal: "retain"`; the other stages are disposable.
- **No long-lived AWS keys.** CI assumes `dilm-github-deploy` (or
  `dilm-github-deploy-production`, which trusts only the `production` GitHub
  Environment) through OIDC. Locally, use `AWS_PROFILE=dilm-spike` — the
  `credential_process` shim that lets SST read `aws login` console credentials.

## Where things live

- [infra/sst.config.ts](infra/sst.config.ts) — every AWS resource is defined
  here; app-level scripts only proxy `pnpm --filter infra`.
- [infra/bootstrap/github-oidc.yaml](infra/bootstrap/github-oidc.yaml) +
  [scripts/bootstrap-aws.sh](scripts/bootstrap-aws.sh) — CloudFormation for the
  OIDC provider and deploy roles. Run once per account, with human credentials.
  The script reads numeric GitHub org/repo ids because GitHub's `sub` claim is
  `repo:OWNER@ORG_ID/REPO@REPO_ID:…`, and it must never hand
  `CreateOidcProvider=false` to a stack that already owns the provider.
- [infra/bootstrap/ses-identities.yaml](infra/bootstrap/ses-identities.yaml) +
  [scripts/bootstrap-ses.sh](scripts/bootstrap-ses.sh) — the three SES sender
  domains, created once per account (not per stage, since all stages share the
  account). The script
  prints the DNS records to add and the verification status.
- [scripts/db/create-express-cluster.sh](scripts/db/create-express-cluster.sh)
  — the `dev` database: a Free-plan Aurora express cluster (no VPC, IAM auth
  only, no CloudFormation support), so it is created by script and
  `sst.config.ts` only reads it. `staging`/`production` keep the locked
  Aurora architecture; `databaseMode(stage)` in `infra/src/database.ts` picks.
  The app's sign-in follows `DATABASE_AUTH` (`password` | `iam` | `secret`)
  through `databasePoolConfig` in `packages/runtime-config`.
- [.github/workflows/](.github/workflows/) — `ci.yml` (PR: typecheck + diff),
  `deploy-staging.yml` (push to `main`), `deploy-production.yml` (manual
  dispatch behind the `production` environment approval), `migrate-dev.yml`
  (manual: Payload migrations against dev with an IAM token).

- [.claude/agents/](.claude/agents/) and
  [.claude/skills/epic-run/](.claude/skills/epic-run/SKILL.md) — how tickets
  are run by subagents: independent tickets in parallel, each in its own
  worktree, one `dilm-executor` per ticket and one `dilm-reviewer` per pull
  request, reviewing while CI runs. [apps/cms/CLAUDE.md](apps/cms/CLAUDE.md)
  holds the CMS patterns and gotchas.

## Task workflow

Every task follows these four steps, not just the code change itself.

1. **No comments in the code** beyond `TODO(…)` and genuinely
   can't-be-inferred notes. Rationale goes in commit messages, the README,
   CloudFormation `Description:` fields, shell `usage()` text and names.
2. **Validate the result against the task's criteria** before calling it done —
   run `pnpm typecheck`, `pnpm diff --stage staging`, the script itself, or
   whatever actually exercises the change. Report what was run and what it
   said; if something could not be verified, say so plainly.
3. **Open a pull request; never push to `main`.** Branch, commit, push the
   branch and open a PR with `gh pr create` so the change can be reviewed and
   merged by a human. `main` auto-deploys to staging, so a direct push skips
   review entirely.
4. **Explain the change in the chat reply, in plain language.** Walk through
   what was changed and why, in terms a beginner can follow — no unexplained
   jargon — then close with the "What you need to do" section.

## Conventions

- **The client specs are not in this repo.** `docs/` is gitignored and
  `dilm-platform` is public. Cite specs by section in prose and commit messages
  ("Backend Spec §3.7"); never paste their contents into tracked files. Spec §3
  "Locked Decisions" are settled — don't reopen them without James.
- **No explanatory code comments** beyond `TODO(…)` markers. Reasoning belongs
  in commit messages, the README, `usage()` text and names.
- Commit subjects are imperative sentence case, no type prefix; some carry a
  `DILM-<n>:` ticket prefix. Bodies explain the failure and the fix, wrapped at
  ~72 columns.
