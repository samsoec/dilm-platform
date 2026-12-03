# dilm-platform

Infrastructure and application monorepo for **DIL-WEB-2026** — the corporate web
platform for the three DIL Group tenants: `indonesianacidsindustry.com` (PT Indonesian Acids
Industry), `duniakimiautama.com` (PT Dunia Kimia Utama) and `likutelaga.com`
(PT Liku Telaga).

The source-of-truth specs (Backend Base Setup Spec, CMS Development Phase TRD,
Task Breakdown, Architecture Challenge Log) are client-confidential and are
**not** kept in this repository — ask James for access. This README and the
commit messages cite them by section, e.g. "Backend Spec §3.7". The spec's §3
"Locked Decisions" are decided and shouldn't be reopened without James.

## Prerequisites

| Tool    | Version                 | Notes                                              |
| ------- | ----------------------- | -------------------------------------------------- |
| Node.js | 20.20+                  | `.nvmrc` pins 20 — `nvm use`                       |
| pnpm    | 10.14+                  | `corepack enable` picks up the pinned version      |
| AWS CLI | v2                      | Credentials for the DIL AWS account                |
| SST     | 4.x (installed by pnpm) | This is the "SST v3 / ion" line the spec refers to |

All AWS resources live in **`ap-southeast-3` (Jakarta)**, no exceptions — UU PDP
data residency (Backend Spec §3.7).

## First run

```bash
nvm use
corepack enable
pnpm install
```

Deploying needs AWS credentials in your shell. Confirm you're on the right
account and region first:

```bash
aws sts get-caller-identity
aws configure get region   # must be ap-southeast-3
```

> **Local credentials gotcha.** If you sign in with `aws login` (AWS Management
> Console credentials), SST can't read those credentials directly. Use the
> `dilm-spike` profile in `~/.aws/config`, which shims them through
> `credential_process`, and export it before deploying:
>
> ```bash
> aws login                    # browser sign-in, refreshes the session
> export AWS_PROFILE=dilm-spike
> ```
>
> The profile must pin `--profile default` inside its `credential_process`, or
> it recurses on `AWS_PROFILE`. CI is unaffected — it gets credentials from
> OIDC as environment variables.

Then:

```bash
pnpm deploy:dev            # sst deploy --stage dev
pnpm diff --stage staging  # preview changes without applying them
```

`sst` defaults the stage to your local username, which this app rejects on
purpose — a typo'd stage would otherwise create a stray set of resources in the
shared account. **Always pass an explicit stage.**

## Local development stack

Payload and the web app run against local stand-ins for the AWS services, so
work can start on a laptop before any AWS infrastructure exists. You only need
Docker (Docker Desktop, OrbStack or Colima).

| Service   | Stands in for               | Address                                             |
| --------- | --------------------------- | --------------------------------------------------- |
| Postgres  | Aurora PostgreSQL 16        | `localhost:5432`, database `dilm`                   |
| MinIO     | S3 (both buckets)           | API `localhost:9000`, console http://localhost:9001 |
| Mailpit   | SES                         | SMTP `localhost:1025`, inbox http://localhost:8025  |
| ElasticMQ | SQS CV queue + DLQ (opt-in) | API `localhost:9324`, UI http://localhost:9325      |

**Start** (from the repo root):

```bash
cp .env.example .env          # first time only
docker compose up -d
```

Add `--profile queue` to also start ElasticMQ when you're working on the CV
queue. Stop with `docker compose down`; your data is kept.

**Reset** — wipe the database and every uploaded file, then start fresh:

```bash
docker compose --profile queue down -v
docker compose up -d
```

**Run the CMS** once Postgres is up:

```bash
pnpm --filter cms dev
```

Open http://localhost:3000/admin and create the first user. Against the
local `.env` database, Payload syncs the schema from the collection config on
start, so you can iterate on fields without writing a migration each time.
Every deployed database only changes through committed migrations — see
[Database migrations](#database-migrations).

**Uploads** go to the public bucket through `@payloadcms/storage-s3` —
MinIO locally, S3 once deployed. Media files are stored under `media/` and
IR documents under `ir-documents/` (Backend Spec §7.5); nothing is written
to local disk. Browse them in the MinIO console at http://localhost:9001.
Every image upload also gets resized copies from `IMAGE_SIZES` in
`apps/cms/src/storage.ts` — currently `thumbnail` (400×300), `card` (768
wide) and `social-share` (1200×630). To tune them once real designs exist,
edit that one array, then run `generate:types` and `migrate:create`, since
each size has its own columns. The adapter is only ever given the public
bucket: résumés live in the private bucket and are handled by the CV intake
flow alone (FR-CMS-19), and `storage.test.ts` fails if that changes.

**Email** goes through `@payloadcms/email-nodemailer` (FR-CMS-20): to
Mailpit over SMTP while `SMTP_HOST` is set, and straight to Amazon SES
through the SES v2 API once it is empty, as it is on AWS. Open the Mailpit
inbox at http://localhost:8025 to read what the CMS sent. Every message
leaves from a tenant's own `noreply@<tenant-domain>` (see
[SES sending identities](#ses-sending-identities)), resolved in
`apps/cms/src/email.ts`:

- A sender already set to one of the three tenant addresses is kept.
- Anything else, including Payload's own password-reset email, is sent from
  the recipient's tenant: the first tenant on their user record.
- A recipient with no tenant (a super-admin, say) gets `indoacid`'s sender.

Payload's built-in default sender is `noreply@unresolved-tenant.invalid`,
which can never be delivered, so an email that somehow skipped the lookup
is rejected by SES instead of leaving from a shared address.

Both `next` and the `payload` CLI read the repo-root `.env`: `next.config.ts`
loads it with `process.loadEnvFile`, and `pnpm --filter cms payload …` runs
the CLI under `node --env-file-if-exists`. After changing a collection,
regenerate the committed types and admin import map:

```bash
pnpm --filter cms generate:types
pnpm --filter cms generate:importmap
```

**Languages.** The CMS is configured for English and Indonesian, English by
default (Backend Spec §7.7), in `apps/cms/src/localization.ts`. A field only
gets a value per language once it is marked `localized: true`. The Postgres
adapter keeps the language list in a `_locales` enum type, so adding a third
language is a one-line config change plus the migration Payload generates
for it: a single `ALTER TYPE "_locales" ADD VALUE '<code>'` that leaves every
table and existing translation untouched. No content exists yet for any
language beyond the two.

**Seed tenants** once Postgres is up:

```bash
pnpm --filter cms seed:tenants
```

The three tenants (Backend Spec §7.1) are always created by this script,
never typed into the admin panel. Their slugs and domains come from
`TENANT_DOMAINS` in `packages/shared-types`, the same map the web app uses
to route a `Host` header to a tenant, so the two can't drift apart. The
script is safe to re-run: it creates missing tenants, resets any whose name,
domain, default language or brand colour was edited by hand, and reports
each one as `created`, `updated` or `unchanged`. The brand colours live in
`TENANT_BRAND_COLORS` (`apps/cms/src/seed/tenants.ts`): Indonesian Acids
Industry red `#d92d20` (its logo's distinctive colour; the logo's blue
`#2b3d97` is its secondary colour and isn't stored), Dunia Kimia Utama
navy `#1e3a8a`, and Liku Telaga cobalt `#2f6db5`, kept lighter than DKU's
navy so the two don't blur together. If it finds a tenant it didn't seed it
leaves it in place and exits non-zero, because deleting a tenant also
deletes every document that belongs to it.

**Tenant-scoped collections.** One Payload instance serves all three
tenants through `@payloadcms/plugin-multi-tenant`. A collection whose
documents belong to one tenant is wrapped when it is defined:

```ts
export const Posts = withTenantAccess({ slug: "posts", fields: [...] });
```

`withTenantAccess` (in `apps/cms/src/tenancy.ts`) marks the collection, and
`payload.config.ts` hands every marked collection to the plugin, which adds a
required `tenant` field, filters the admin list by the tenant picked in the
sidebar, and limits reads and writes to the user's own tenants. Options the
plugin accepts per collection, such as `{ isGlobal: true }` for one document
per tenant, go in the second argument. Until roles arrive with DILM-15 every
signed-in user can see every tenant.

**Collections.** The data model before any page content exists is seven
collections (Backend Spec §7.2), each in `apps/cms/src/collections/`:

| Collection        | Holds                                                        | Who writes it                            |
| ----------------- | ------------------------------------------------------------ | ---------------------------------------- |
| `users`           | Admin and editor accounts, their roles and tenants           | Super Admins                             |
| `tenants`         | The three companies                                          | `seed:tenants`, Super Admins             |
| `tenant-settings` | One settings document per tenant: contacts, social, SEO, GA4 | Editors; only Super Admins delete        |
| `media`           | Images, publicly readable                                    | Editors                                  |
| `consent-logs`    | UU PDP consent audit trail, never an IP address              | The system only; Super Admins may delete |
| `ir-documents`    | Investor-relations PDFs                                      | Editors                                  |
| `cv-submissions`  | Career applications                                          | The CV consumer; editors change `status` |

Everything except `users` and `tenants` belongs to exactly one tenant, so an
editor or viewer only ever sees their own tenants' documents. "The system
only" means the collection's `create` access is denied to every role, so the
admin panel shows no Create button; server code writes through Payload's
Local API, which skips access checks. In `cv-submissions` only `status` is
editable: what the applicant sent, the résumé's S3 key (a plain text field,
not an upload, since the file sits in the private bucket — FR-CMS-16) and
the email/job-platform bookkeeping fields are read-only for every role,
Super Admins included. `collections.test.ts` pins these rules and fails if a
field that looks like an IP address appears anywhere (FR-CMS-15).

**Layout globals.** The navbar each website shows is the `header`
collection (TRD Content Structure §4.3), a multi-tenant global: the plugin's
`isGlobal` makes `tenant` unique, so each tenant has exactly one header and
the admin opens it directly instead of a list. Up to 8 menu items, each
either a single link or a dropdown with a label and 1–6 links, all built
from the shared `link` field. The menu's order and targets are the same in
English and Indonesian; only the labels are translated, so saving one
language needs every visible label filled in for it. A menu item's hidden
half (the link of a dropdown, the children of a link) is not validated, and
the CTA's link is only required once the button is switched on. Logos are
not stored here; the website reads them from `tenant-settings.brand`, and
the transparent/white navbar style is presentation, not content. Access
matches `tenant-settings`: editors edit their own tenant, viewers read it,
only Super Admins delete. Every save is kept as a version for rollback;
there are no drafts.

The `footer` collection (§4.4) works the same way: one per tenant, same
access and versioning. It holds the contact band (a localized eyebrow, a
heading, a required primary button and an optional secondary one), up to 4
link columns of up to 8 links, an optional "Part of" block (label, logo,
link) and the copyright line. The heading is rich text whose editor offers
only italic; the server also rejects any other formatting, headings, lists
or links pasted in. The copyright is a template: `{year}` is filled in when
the page renders and `{legalName}` from `tenant-settings.brand.legalName`,
so editors never type the year, and any other `{…}` placeholder is
rejected. The footer's logo, tagline, phone, email, address and social
links are not stored here; they come from `tenant-settings`.

**Seed the layout** after the tenants (§4.5):

```bash
pnpm --filter cms seed:layout
```

It gives each tenant the approved Figma navbar and footer, so editors adjust
a finished layout instead of filling in an empty form. The English labels
are copied from Figma character for character, design inconsistencies
("Product & Solutions" next to "Products & Solutions", "Contact US")
included, for editors to correct in the admin panel. The Indonesian labels
start as copies of the English ones, waiting to be translated. Links point
at the sitemap paths, such as `/about-us/overview`, even before those pages
exist. #BetteringYourWorld is one page owned by Liku Telaga, so on the other
two sites it links out to `https://likutelaga.com/bettering-your-world`. The
copyright line uses the `{year}` and `{legalName}` placeholders instead of
the Figma text's fixed "2025 PT Indonesia Acid Industry". Search starts
hidden and the "Part of" block starts switched off until someone uploads its
logo. Brand details and social links are left to `tenant-settings`, since
each company supplies its own.

The script never overwrites: a tenant that already has a header or footer
is reported as `skipped`, so re-running it keeps every editor change. It
exits non-zero if any of the three tenants is missing; run `seed:tenants`
first.

**Seed the pages** after the tenants (and the layout):

```bash
pnpm --filter cms seed:pages
```

It builds the starting site from the Figma prototype: the shared pages, the
three categories, the product, solution, job, post and category templates
and, per company, 13 pages, the career and publication routing and the site
messages. It is meant for a fresh, empty site, like the other seeds. Pages
are matched by path, so a page an editor renamed or moved is created again
on the next run, and a crash between a page's English draft and its
Indonesian copy or publication leaves an English-only draft that later runs
skip. Required photos hold a generated grey placeholder, Home and Privacy
Policy stay drafts, and the other two companies get neutral wording instead
of Dunia Kimia Utama's facts. `apps/cms/scripts/test-seed-pages.sh` runs the
seed twice on a scratch database and checks it, then runs the publish
revalidation tests (`src/revalidation.db.test.ts`) on a second one.

**Sign-in lockout.** Admin and editor accounts use Payload's built-in
email/password login. After 5 wrong passwords in a row an account is locked
for 10 minutes, even for the right password (Backend Spec §7.4). A Super
Admin can lift it early with the admin panel's unlock button. The numbers
are fixed in `LOGIN_LOCKOUT` in `apps/cms/src/collections/Users.ts`, not read
from the environment, so every stage behaves the same. There is deliberately
no MFA: no MFA/TOTP fields, plugins or flows (Backend Spec §3.3), and
`auth.test.ts` fails if one appears. To prove the lockout against a real
database, run

```bash
pnpm --filter cms verify:login-lockout
```

It creates a throwaway user, fails its login five times, checks that the
correct password is then refused for ~10 minutes, and deletes the user. It
uses whichever database the runtime config points at, so the same command
verifies staging.

The sign-in card (`src/admin/components/login/SignInForm.tsx`) posts to
Payload's own `POST /api/users/login`, so authentication and the lockout stay
Payload's. It only words the outcome: "Email or password is incorrect." for
any rejection, never how many tries are left, and the lock card when the
answer is Payload's `userLocked` message (overridden in `src/admin/login.ts`).
Sign-out and session expiry land on `/admin/login?notice=signed-out` or
`?notice=expired`; `?notice=password-updated` is for the reset and
change-password flows.

**Admin theme.** The admin panel's DIL Group look (TRD-UI §4.2) lives in
`apps/cms/src/admin/styles/`, loaded once from `app/(payload)/layout.tsx`:

- `tokens.scss` holds every colour, radius and font as a `--dil-*` variable,
  once for light and once for `html[data-theme="dark"]`. Change a colour
  here and nowhere else.
- `payload-theme.scss` points Payload's own `--theme-*`, `--style-radius-*`
  and `--font-*` variables at those tokens, so native fields, buttons and
  lists follow the theme without per-component CSS.
- `fonts.scss` and `overrides.scss` add the self-hosted fonts and the few
  rules variables can't reach.

Everything sits in `@layer dil`, declared after Payload's
`payload-default` layer, so it wins without `!important`. Tailwind is
never imported into the admin. `src/admin/theme.test.ts` fails if a text
colour pair drops below WCAG AA in either theme, so a new token pair
belongs in its list. Filled buttons follow TRD-UI §4.2 and use
`--dil-brand` (#558ed4) with white text. That pair is 3.4:1, under AA's
4.5:1, so it is deliberately not in the test's list.

Plus Jakarta Sans and JetBrains Mono (both SIL OFL) and Material Symbols
Rounded (Apache 2.0) are committed woff2 files in `src/admin/fonts/`, so the
admin never calls Google Fonts. The icon font is a subset holding only the
icons listed in `ICON_NAMES` (`src/admin/icons.ts`); the `IconName` type stops
a component from asking for one that isn't there. To add an icon, add its
name to that list (it must stay alphabetical), rebuild the subset, and
replace `material-symbols-rounded.woff2` with the woff2 file linked in the
returned CSS:

```bash
NAMES=$(grep -o '"[a-z_]*"' apps/cms/src/admin/icons.ts | tr -d '"' | paste -sd, -)
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
curl -A "$UA" "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..24,400,0..1,0&icon_names=$NAMES&display=block"
```

A full browser user agent matters: with a short one Google serves TrueType
instead of woff2. The test checks that every font is woff2, that the icon
subset stays under 60 KB and that the five files stay under 250 KB together.

**Component kit.** Every custom admin screen builds its states from
`src/admin/components/kit` (TRD-UI §4.5, design cards K-01 to K-08), so busy,
error, read-only and destructive states look the same everywhere:

- `ActionButton` wraps Payload's own `Button`: primary, secondary,
  destructive and text. `busy` keeps the label and adds a spinner;
  `unavailableReason` disables it and prints the reason next to it. Actions a
  role can't take are hidden, never shown as unavailable.
- `StatusChip` (application, document, job, sync and user statuses), `Banner`
  (info, warning, error, read-only), `Tag` / `LocaleTag` / `SameAsEn` /
  `SuperAdminTag` / `CountTag`, `SegmentedControl`, `ReadOnlyHint`.
- `PublishBadge` / `JobListingBadge` / `ReachBadge` (R2 content screens) with
  the pure helpers `getPublishStatus`, `getJobListing` (`kit/publication.ts`)
  and `getReach` (`kit/reach.ts`). They import nothing from Payload, so lists,
  editors, pickers and dialogs can call them from server and client
  components. A list row's `_status` can read `changed` (Payload's list-only
  value); pass `hasPublishedVersion` when the caller has looked up the live
  row. Products and solutions have an owner tenant but reach all sites;
  `ALL_SITE_COLLECTIONS` lists the kinds that do.
- `ConfirmDialog` sits on Payload's modal. Focus starts on Cancel, Esc
  closes it and focus goes back to the button that opened it; `typeToConfirm`
  asks for `DELETE` before an irreversible delete.
- `notify()` shows a kit toast: bottom-right, 6 s, paused while hovered or
  focused, with at most one action. Payload's own toasts get the same look and
  6 s through `admin.toast`.
- `LoadingBlock` / `Skeleton` / `useWakeUpNotice` show a skeleton first and,
  after 3 s, the "CMS is waking up" line.

Native fields need no wrapper: focus, error and read-only states are CSS in
`styles/kit.scss`. Give a checkbox field `admin.className: "dil-switch"` for
the switch look, or a horizontal radio field `admin.className:
"dil-segmented"` for the segmented control.

**Pages tree.** `pages` replaces its default list with
`src/admin/components/pages/PagesView.tsx` (`admin.components.views.list`,
TRD-PM §4.1, snapshot 4a). The server component reads the selected
company's pages plus the shared pages once, with `overrideAccess: false`
(`src/admin/data/pagesTree.ts`), builds the tree and the rows in
`pagesModel.ts`, and hands them to the client `PagesTree`, which only does
expand/collapse, search, chips and the row menu. Status comes from
`getPublishStatus` (a draft newer than the published version reads
"Changed since publish") and reach from `getReach`. Rules worth knowing:

- Siblings sort by creation order, shared pages first; a page whose parent
  is trashed is listed at the top level until the parent is restored.
- "Forwards → X" appears when `redirectTo` has a target; X is the target
  page's title in the content language (or the host / path for an external
  or internal link). "Jobs live here" and "Posts & search" come from
  `tenant-settings` `routing.careerPage` / `routing.publicationPage`.
- "Not in header" means nothing in the header (`navItems` single links and
  dropdown children, an enabled call-to-action) or in the footer link
  columns links to the page, either by reference or by an internal path
  equal to the page's path in any language (trailing slash ignored), so
  footer-only pages such as the legal ones are not flagged. Home and
  forwarding containers are never flagged.
- New page and Add child page open the PG-01 dialog
  (`NewPageDialog.tsx`, hosted by `NewPageHost.tsx` on the Pages list)
  instead of a blank document; the blank create view still exists, reads
  `?parent=<id>` through the `parent` field's default value and sends the
  editor back to the list with the dialog open. The dialog talks to three
  endpoints on `pages` (`src/pageDialog.ts`): `GET /api/pages/parent-options`
  (this company's pages plus shared pages, read as the user), `POST
/api/pages/check-slug` (the same `validatePageSlug` the save hook runs,
  after the shape rules in `slugRules.ts`) and `POST
/api/pages/create-draft` (checks again, then creates a draft in English
  and writes the Indonesian slug as a second draft write). All three need a
  tenant editor of the company named in the request and re-check the parent
  against the company, so a crafted parent is refused here and by
  `keepParentInTenant`. An empty Indonesian slug is allowed: that address
  uses the English slug and the dialog says so. Preview is shown disabled
  until the preview feature exists, and Unpublish / Move to trash use the
  plain kit confirmation until the impact-aware publish dialogs land.
- Restore sets `_status: "draft"` and moves the page to the top level when
  its old parent is trashed or gone. Viewers get no menu and no New page;
  Super Admins also get the row menu on shared pages and Delete
  permanently in the trash.
- Arrow keys follow the WAI-ARIA tree pattern: Up/Down/Home/End move,
  Right opens or steps into the first child, Left closes or goes to the
  parent, Enter opens the page. Only the active row (and its link and menu
  button) is in the tab order.

**Admin sidebar.** `admin.components.Nav` points at
`src/admin/components/nav/AdminNav.tsx` (TRD-UI §5.1), which replaces
Payload's default sidebar with a tenant card, grouped links and a user
footer. It builds its links from the same list Payload's own sidebar uses,
so a collection a role can't read never shows up. Groups and their order
come from `NAV_GROUPS` in `src/admin/navGroups.ts`; inside a group, each
collection's `custom.nav` gives its icon, its position (`order`) and an
optional count badge (`badge`, a key of `NAV_BADGES` in
`src/admin/data/badges.ts`). A new collection only needs
`admin.group: navGroup("…")` and a `custom.nav`, and `collections.test.ts`
fails if either is missing.

The tenant card is filled with the tenant's `brandColor`, which only Super
Admins can set and which must leave white text at 4.5:1 or better. Dark
mode uses a lighter shade of the same colour, worked out in code
(`darkTenantColor` in `src/admin/brandColor.ts`) rather than stored. The
card's switcher calls the multi-tenant plugin's `setTenant`, so on Header,
Footer or Tenant settings the plugin's own redirect opens the other
tenant's document.

The counts and the "needs attention" dot on Tenant settings are worked out
on the server for the selected tenant only. Every Local API read under
`src/admin` passes `overrideAccess: false`, so it sees only what the signed-in
user may see; `src/admin/access-guard.test.ts` fails if one doesn't. The
dot follows the completeness rules in `src/admin/data/completeness.ts`
(TRD-UI FR-UI-45), which the tenant-settings screen and the dashboard will
reuse.

How it lines up with AWS:

- **One `.env`, read by both sides.** Docker Compose reads `.env` for ports,
  credentials and bucket names, and `@dilm/runtime-config` reads the same
  file when `RUNTIME_CONFIG_SOURCE=env`. Application code calls
  `getRuntimeConfig()` and gets the same typed object locally and on AWS —
  only where the values come from changes. Every variable is explained in
  [`.env.example`](.env.example).
- **Same database shape.** Postgres runs major version 16 like Aurora, and the
  app connects as a non-superuser `payload_app` that owns the database, just as
  it will on AWS. The master `postgres` user is for admin work only.
- **Same connection pool.** `databasePoolConfig(database, client)` in
  `@dilm/runtime-config` is the one place a `pg` pool is configured. It
  applies the Backend Spec §8.2 pool sizes and timeouts for `"cms"`,
  `"cv-consumer"` or `"migrations"` identically in every environment; only
  the sign-in changes with `DATABASE_AUTH` (`password` here, `iam` on dev,
  `secret` on staging/production — see [Dev database](#dev-database-free-plan)). Payload 3.90.2's Postgres adapter keeps
  the client it checks out while connecting, which pins one connection
  forever and would stop Aurora from auto-pausing.
  `patches/@payloadcms__db-postgres@3.90.2.patch` backports the upstream fix
  (payloadcms/payload#17831, so far only released on the v4 line). Drop it
  when Payload is upgraded past a 3.x release that includes the fix.
- **Same bucket split.** `dilm-local-public` is anonymously readable (standing
  in for the Cloudflare path); `dilm-local-cv-private` has no public access.
- **Same CPU architecture.** Every container runs as `linux/arm64`, matching
  the Lambda runtime, so a `sharp` build for the wrong architecture fails on
  your laptop rather than in AWS. On an Intel/AMD machine without arm64
  emulation, set `DOCKER_PLATFORM=linux/amd64` in `.env`.

What the local stack **can't** reproduce, and is still verified on AWS
(staging): Aurora's ~15s resume from auto-pause and the auto-pause itself, TLS
against the RDS CA bundle, Lambda bundle size and cold start, and the SES
permission scoped to the three verified sender identities.

MinIO's official Docker images were discontinued in late 2025, so the stack
uses [`pgsty/minio`](https://hub.docker.com/r/pgsty/minio), a
community-maintained build of the same server, pinned to a fixed release.

## Bootstrapping an empty CMS database

`scripts/bootstrap-cms.sh --stage <staging|production|local> --email <address>`
takes an empty database to a usable CMS: migrate, `seed:tenants`, the first
Super Admin (`seed:admin`) and, with `--demo`, `seed:layout` + `seed:pages`.
Re-running it changes nothing: no migration, tenant, user or page is
duplicated, and an existing user (so an existing Super Admin's password) is
never touched. On staging and production it signs in as `payload_app` through
the `dilm-<stage>-payload-app` secret over verified TLS, like the deploy
migration step, and never uses the Aurora master login.

It is an operator-run script, not a workflow, so the password is typed at a
hidden prompt or generated and shown once on the terminal
(`--generate-password`); `BOOTSTRAP_ADMIN_PASSWORD` is the CI route, from a
repository secret (it is masked in GitHub Actions). Production needs
`--confirm-production` and never gets demo content. Run `--help` for details.

Things to know:

- A generated password lands in terminal scrollback, and in any
  `2>&1 | tee` or `script` session wrapped around the command. Change it after
  the first sign-in.
- `--demo` is for empty databases only. The demo seed matches pages by path, so
  it would recreate a demo page an editor renamed or moved.
- Production also needs the AWS account id typed (or
  `BOOTSTRAP_CONFIRM_ACCOUNT`); `--stage local` refuses a non-local
  `DATABASE_HOST`.
- Super Admin recovery. A locked account clears itself after 10 minutes (5
  failed attempts), or a Super Admin can unlock it in the admin panel; the
  forgot-password email works for a Super Admin who still has a mailbox.
  If the only Super Admin was deleted (a Super Admin cannot delete themselves,
  so this needs database access) or lost the role while other users remain,
  run `pnpm --filter cms grant:super-admin <email>` against the stage's
  database for an existing user. If no users remain, re-run this script.
  There is no other recovery path in the repo.

## Database migrations

A migration is a committed file in `apps/cms/src/migrations/` that describes
one change to the database's shape — new tables, columns or enum values — in
SQL, with an `up` to apply it and a `down` to undo it. Deployed databases only
ever change by running these files, as an explicit CI step before the new
version goes live (Backend Spec §8.1, §13). The CMS never reshapes a database
while starting up: schema sync is on only for databases configured from a
local `.env`, and Payload's run-migrations-on-start option is left off.

After changing a collection, generate the migration and commit it with the
change:

```bash
pnpm --filter cms migrate:create add_news_summary   # writes <timestamp>_add_news_summary.{ts,json}
pnpm --filter cms generate:types
```

Payload compares the collection config with the snapshot (`.json`) of the
latest migration, so this needs no database. Read the generated SQL before
committing — a renamed field shows up as a dropped column plus a new one, and
that drops its data. The files are Payload's output verbatim, so ESLint and
Prettier skip the folder.

To check the migrations themselves, run them against an empty database:

```bash
docker compose down -v && docker compose up -d
pnpm --filter cms migrate          # apply every pending migration
pnpm --filter cms migrate:status   # list which have run
```

Reset first if you have already run `pnpm --filter cms dev` against that
database: a schema Payload synced on start isn't recorded as a migration, and
`migrate` stops to ask before touching it.

`pnpm --filter cms check:migrations` does the whole proof in one command on
its own scratch database, without touching yours: apply everything, roll
everything back, apply again, and confirm `migrate:create` has nothing left to
write.

The `Payload migrations` CI job runs on every pull request. It applies every
migration to an empty Postgres 16, then runs `migrate:create --skip-empty` and
fails if that writes a file — meaning a collection changed without its
migration being committed.

The staging and production deploy workflows run `sst deploy` first and then
`scripts/ci/migrate-deployed.sh`, so for a moment the new code is live on the
old schema, and stays there if a migration fails. Write every migration
expand-then-contract: it must work with the previous code version, so add
columns and tables in one release and drop or rename them in a later one.

### Postgres version

Every environment runs Postgres 16: `compose.yaml` and the CI job use
`postgres:16-alpine`, and staging and production Aurora (DILM-5) must use an
Aurora PostgreSQL 16 engine version. Pick the minor from
`aws rds describe-orderable-db-instance-options --engine aurora-postgresql
--db-instance-class db.serverless --region ap-southeast-3` when DILM-5 pins
it, and check it against the `dev` express cluster's `EngineVersion`
(`aws rds describe-db-clusters --db-cluster-identifier dilm-dev-db`).
`infra/sst.config.ts` currently sets only the major (`16`) with a
`TODO(DILM-172)`: no minor has been pinned yet.

### Staging and production Aurora

`sst deploy` creates the cluster `dilm-<stage>-db`: one `db.serverless` writer,
0 to 1 ACU, auto-pause after 300s, encrypted, 7-day backups, publicly
accessible in the public subnets, with `rds.force_ssl=1` and
`password_encryption=scram-sha-256`. The master credential is RDS-managed in
Secrets Manager (ARN in the `databaseMasterSecretArn` output). After the first
deploy run `scripts/db/create-payload-app-role.sh --stage <stage>` to create
the `payload_app` role and write the first value into the
`dilm-<stage>-payload-app` secret, which the deploy creates empty (see
"Rotation of the `payload_app` secret" below). Production
has deletion protection and a final snapshot and is retained on removal.

The runtime-config pool verifies TLS against Node's default CAs, which lack
the Amazon RDS CA. The CV consumer therefore ships
`infra/src/rotation/ap-southeast-3-bundle.pem` as `ca-bundle.pem` and sets
`NODE_EXTRA_CA_CERTS=/var/task/ca-bundle.pem` on Aurora stages. DILM-38 must
do the same for the Payload function (or change `pool.ts`). The consumer also
installs `sharp` as an external package, because `config.ts` imports it and
esbuild cannot bundle its native binary.

## Code quality

One command per check, run from the repo root over every package:

```bash
pnpm lint          # eslint across the whole workspace
pnpm typecheck     # tsc --noEmit, strict
pnpm test          # vitest, one project per package
pnpm format        # prettier --write . (pnpm format:check in dry-run)
```

`pnpm verify` runs all four in one go (format check, lint, typecheck, test)
and keeps the output short: one line per check, and only the end of a failing
check's output with the path of its full log. Pass test files to run just
those: `scripts/verify.sh apps/cms/src/paths.test.ts`.

`pnpm install` installs a Husky `pre-commit` hook that runs `lint-staged`, so
staged files are linted with `--fix` and formatted before a commit is created.
CI runs the same `lint`, `typecheck` and `test` scripts on every PR.

## Working with agents

Tickets can be run by Claude Code agents, one pull request per ticket. The
setup is tuned to keep usage down, because an agent re-reads its whole history
on every step, so long-lived or chatty agents are what cost the most.

- `.claude/agents/dilm-executor.md` implements one ticket and stops once its
  pull request is open.
- `.claude/agents/dilm-reviewer.md` reviews one pull request from its diff. A
  new one is started for every pull request; it is never reused.
- `.claude/skills/epic-run/SKILL.md` (`/epic-run`) is the coordinator's
  method: ticket files, order, one fix round, merge, and browser checks
  batched per step instead of per ticket.
- `apps/cms/CLAUDE.md` lists where each existing pattern lives and the Payload
  behaviours that cost time before, so agents do not rediscover them.
- `scripts/wait-pr-checks.sh <pr>` waits for CI in one command.
- `pnpm --filter cms qa:shots --path /admin/...` saves screenshots of an admin
  page as each QA role, width and theme under the gitignored `docs/qa-shots/`.

## Stages

One AWS account holds all three stages, isolated by SST stage-prefixing
(`dilm-<stage>-<resource>`, e.g. `dilm-production-public`) rather than AWS
Organizations — Backend Spec §3.7.

| Stage        | Purpose                             | Deploy trigger                                                               |
| ------------ | ----------------------------------- | ---------------------------------------------------------------------------- |
| `dev`        | Personal/shared sandbox             | Feature branch, or manual `sst dev`                                          |
| `staging`    | Client review, pre-prod smoke tests | Merge to `main` (automatic)                                                  |
| `production` | Live traffic on the three domains   | Manual `workflow_dispatch` + approval on the `production` GitHub Environment |

`production` is deploy-protected and set to `retain` on removal; the other
stages are disposable.

## One-time AWS bootstrap

Creates the GitHub Actions OIDC identity provider and the two SST deploy roles.
Run once per AWS account, with human credentials — after this, **no long-lived
AWS access keys exist anywhere**.

```bash
AWS_PROFILE=<your-profile> ./scripts/bootstrap-aws.sh samsoec dilm-platform
```

It prints two role ARNs. Wire them up in GitHub:

- `AWS_DEPLOY_ROLE_ARN` (repository secret) → `dilm-github-deploy`, used by CI
  and the staging deploy. A secret of the same name inside the `staging`
  Environment, which the staging workflow runs in, takes precedence.
- `AWS_DEPLOY_ROLE_ARN` (secret **inside** the `production` Environment) →
  `dilm-github-deploy-production`. That role only trusts the `production`
  environment, so the approval gate can't be bypassed by pushing a branch.

The template is [`infra/bootstrap/github-oidc.yaml`](infra/bootstrap/github-oidc.yaml).

When that template changes (for example a new IAM action the deploy roles
need), run the same command again on every account that already has the
stack: it updates the roles in place, and the role ARNs stay the same.

## Dev database (Free plan)

The CMS Development phase runs on an AWS **Free-plan** account, which only
offers Aurora PostgreSQL in **express configuration**: no VPC (it is reached
through Aurora's internet access gateway), IAM authentication only, no
Secrets Manager credential, the default parameter group, an engine version
AWS picks, and no CloudFormation/SST support. So the `dev` stage uses such a
cluster, created by a script, while `staging` and `production` keep the
locked architecture (Backend Spec §3.2, §8). Which one a stage gets is decided
by `databaseMode(stage)` in [`infra/src/database.ts`](infra/src/database.ts).

| Stage                   | Database                            | App signs in with                                                                    | Payload reserved concurrency             |
| ----------------------- | ----------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------- |
| local                   | Docker Postgres                     | `DATABASE_AUTH=password`                                                             | —                                        |
| `dev`                   | Express cluster `dilm-dev-db`       | `DATABASE_AUTH=iam`: a fresh IAM token per connection                                | unset (Free plan caps the account at 10) |
| `staging`, `production` | Locked-architecture Aurora (DILM-5) | `DATABASE_AUTH=secret`: `payload_app` from Secrets Manager, read once per cold start | 10                                       |

Create the cluster once per account, before the first `sst deploy --stage dev`:

```bash
AWS_PROFILE=<your-profile> ./scripts/db/create-express-cluster.sh
```

It creates the cluster (0–1 ACU, auto-pause after 300s), the `dilm` database
and the `payload_app` login with `rds_iam`, then prints the `.env` lines for
connecting a local Payload to it. It is safe to re-run. Express clusters pick
their own PostgreSQL major version; if it differs from the `postgres` image
pinned in `compose.yaml` and `ci.yml`, the script says so and exits non-zero,
and both pins should be moved to match.

`sst deploy --stage dev` then reads the cluster's endpoint and exposes it as
the `Database` linkable, whose link grants `rds-db:connect` as `payload_app`
only. The same permission is attached to `dilm-github-deploy` so the
**Migrate dev database** workflow can run `payload migrate` against dev with
an IAM token.

IAM tokens last 15 minutes, but only for opening a connection: the pool asks
for a new token each time it opens one, and an open connection is unaffected
when its token expires. Idle connections close after 30s either way, so the
cluster can still pause.

## SES sending identities

Each tenant sends email from its own domain through SES (Backend Spec §3.5):

| Tenant       | Sender                                |
| ------------ | ------------------------------------- |
| `indoacid`   | `noreply@indonesianacidsindustry.com` |
| `duniakimia` | `noreply@duniakimiautama.com`         |
| `likutelaga` | `noreply@likutelaga.com`              |

An SES domain identity exists once per AWS account and region, and all three
stages share one account, so the identities are created once by a bootstrap
stack rather than by `sst.config.ts`. Run it with human credentials:

```bash
AWS_PROFILE=<your-profile> ./scripts/bootstrap-ses.sh           # create, then print DNS records + status
AWS_PROFILE=<your-profile> ./scripts/bootstrap-ses.sh --status  # re-check after DNS changes
```

The template is [`infra/bootstrap/ses-identities.yaml`](infra/bootstrap/ses-identities.yaml).
It creates:

- **Three domain identities**, each signing with Easy DKIM (2048-bit).
- **A custom MAIL FROM domain, `mail.<domain>`**, so SPF passes and aligns
  for DMARC without editing the root domain's SPF record — which may already
  belong to the company's mailbox provider (`likutelaga.com` uses Microsoft
  365, for example).
- **The `dilm-transactional` configuration set**, the default for all three
  identities. It turns on reputation metrics, suppresses addresses that
  bounced or complained, and publishes send / delivery / bounce / complaint /
  reject counts to CloudWatch per sender domain. The sender-reputation alarm
  reads these metrics.

The identities are kept (`Retain`) if the stack is ever deleted, because
recreating them issues new DKIM keys and breaks the DNS records.

### After running the script

1. **Add the DNS records it prints** at each domain's DNS host — three DKIM
   `CNAME`s, one `MX` and one SPF `TXT` on `mail.<domain>`, and a DMARC `TXT`
   only where the domain has none yet (it starts at `p=none`; tighten it once
   reports look clean). On Cloudflare, set every one of them to **DNS only**
   (grey cloud). Verification usually takes minutes, and at most 72 hours;
   re-run with `--status` until every domain shows `verified=True`,
   `dkim=SUCCESS` and `mail-from=SUCCESS`.
2. **Request production access.** A new account is in the SES sandbox: it can
   only send to verified addresses, at most 200 a day. Request production
   access once the domains verify, from the SES console (Account dashboard →
   Request production access), or:

   ```bash
   aws sesv2 put-account-details --region ap-southeast-3 \
     --production-access-enabled --mail-type TRANSACTIONAL \
     --website-url https://indonesianacidsindustry.com \
     --use-case-description "Password resets and job-application notifications for three corporate sites. Bounces and complaints are suppressed automatically." \
     --contact-language EN
   ```

   AWS answers within about a day. `--status` shows `ProductionAccess: True`
   once it is granted.

3. **Confirm the pricing plan is à-la-carte** ($0.10 per 1,000 emails), not
   Essentials ($0.16 per 1,000). There is no CLI for this: check the SES
   console's Account dashboard.

### Who may send

`sst.config.ts` creates one IAM policy per stage,
`dilm-<stage>-payload-ses-send`, for the CMS function and the CV consumer
(FR-CMS-22). It allows `ses:SendEmail` and `ses:SendRawEmail` only on the
three identities above and the `dilm-transactional` configuration set —
no wildcard — and only when the sender is exactly `noreply@` one of the
three root domains. That last condition matters because a verified domain
identity also lets SES send from any of its subdomains. The policy is built
in `infra/src/ses.ts` from the same tenant list the CMS uses.

### Staging without the tenant domains

On an account that cannot verify the three tenant domains (the personal
staging account before DNS control), set one shared sender at deploy time:

```bash
SES_SHARED_SENDER=dev-mail@example.org pnpm deploy:staging   # address, or an address under a verified domain
SES_SHARED_SENDER_IDENTITY=example.org                        # only when a domain identity covers the address
```

The send policy then names exactly that identity, the `dilm-transactional`
configuration set and that one `From` address. The CMS reads the same
setting (`SES_SHARED_SENDER` and `SES_SHARED_SENDER_IDENTITY` with
`RUNTIME_CONFIG_SOURCE=env`, or the `EmailSender` SST linkable with the `aws`
source) and sends every tenant's mail from the shared
address, keeping the tenant's name as the From name and prefixing the subject
with `[<tenant name>]`. `production` refuses `SES_SHARED_SENDER`.

To use it: verify the identity (`aws sesv2 create-email-identity
--email-identity <address-or-domain>` and click the link or add the DNS
records), set `dilm-transactional` as its default configuration set, and,
while the account is in the SES sandbox, verify each recipient the same way.

## CMS admin entry and IP allowlist

The CMS admin is served by a CloudFront distribution on its default
`https://<id>.cloudfront.net` domain, printed as the `adminUrl` stack output.
There is no custom domain and no Cloudflare in front (those are DILM-9 and
DILM-170), so Payload runs at the root of the host: no stage path, `serverURL`
stays unset and every admin, login, logout and download link is relative.

```text
viewer -> CloudFront (viewer-request function: IP allowlist, x-forwarded-host)
            |-- /_next/static/*, brand/*, favicon.svg -> private S3 (OAC)
            `-- everything else -> API Gateway (x-api-key origin header) -> Lambda
```

Threat model, in the order a request meets it:

- **Who may reach it.** A CloudFront Function on every viewer request compares
  `event.viewer.ip`, the TCP source address CloudFront saw (not a spoofable
  header), with the allowlist and answers `403` to anyone else, including for
  static files. IPv6 is disabled on the distribution so a viewer always has an
  IPv4 address to match. The function is built from `ADMIN_ALLOWED_IPS` in
  `infra/src/edge.ts`; the repo, not WAF, holds the rule, because a CloudFront
  web ACL must live in us-east-1 and the data-residency rule forbids any
  us-east-1 resource.
- **No bypass through the execute-api URL.** API Gateway can no longer see the
  viewer IP (it sees CloudFront), so the old IP resource policy is gone.
  Instead every method requires an API key (`apiKeyRequired`). CloudFront adds
  it as the `x-api-key` origin header, overriding anything the viewer sends;
  API Gateway answers `403` to any other caller before the Lambda runs. The key
  is generated by API Gateway at deploy time, lives only in Pulumi state and
  the distribution's origin config, never in the repo, variables or outputs.
  Rotate it by replacing the `AdminApiOriginKey` resource and redeploying.
  An API key is a shared secret, weaker than the old IP check; anyone who
  learned it could reach the Lambda directly without being on the allowlist.
- **Static files.** The S3 bucket `dilm-<stage>-cms-static` blocks all public
  access, is TLS-only and admits only this distribution's origin access
  control. The files are uploaded from `apps/cms/.open-next/assets` (so run
  `pnpm --filter @dilm/cms build:open-next` first); `/_next/static` is cached
  for a year (immutable, content-hashed), other public files for an hour.
- **Host.** CloudFront cannot forward the viewer `Host` to API Gateway, so the
  same function copies it to `x-forwarded-host`, which OpenNext uses as the
  request host. Payload then builds absolute links (invites, password reset)
  from the CloudFront domain without the function needing to know it, so the
  distribution and the Lambda have no circular dependency.
- **Limits.** The origin read timeout is 30 s against API Gateway's 29 s, so
  the gateway answers first. Binary bodies pass unchanged (`binaryMediaTypes`
  is `*/*`). API Gateway still caps a body at 10 MB and the Lambda at 6 MB.

The four static IPs (the maintainer plus 3 PICs) are stage config, never code:

```bash
ADMIN_ALLOWED_IPS=203.0.113.1,203.0.113.2,203.0.113.3,198.51.100.4 pnpm deploy:staging
```

In CI the same value is the repository variable `ADMIN_ALLOWED_IPS` (the PR
`sst diff` falls back to a documentation address when it is unset; the deploy
workflows do not). The repository is public and GitHub variables are not masked, so the
allowlisted IPs show up in `sst diff` and deploy logs (the function code). That
exposure is accepted for now; moving the value to a secret is a decision for
the owner.

Only single IPv4 addresses are accepted, at most four, and
an empty list fails the deploy, so the admin never opens by accident.

Changing the allowlist means changing the variable and redeploying the whole
stage; the edge function is republished by the deploy. The step-by-step is in
"Deploying the CMS to staging".

## CV intake consumer

A career application reaches the CMS as a message on the CV queue: the
website puts the résumé in the private bucket and sends
`{ submissionId, tenant, fields, resumeFileKey }` (the `CvQueueMessage`
contract in `packages/shared-types`). A small Lambda,
`apps/cms/src/cv-intake/handler.ts`, turns each message into three things
(FR-CMS-24 to 27, 33, 34; Backend Spec §12.1):

1. **One `cv-submissions` record**, written through Payload's Local API
   (in-process, never an HTTP call to the CMS) and keyed on `submissionId`.
   If the record already exists it is reused, so a redelivered message never
   creates a second one.
2. **Two emails**, sent only after the record is saved: a confirmation to
   the applicant, in the tenant's default language, and a notification to
   the tenant's `recruiterEmail` from `tenant-settings`, with Reply-To set to
   the applicant. Both come from that tenant's `noreply@`. Each is stamped
   (`applicantNotifiedAt` / `recruiterNotifiedAt`) right after it is sent and
   skipped if already stamped.
3. **One webhook call to the job-application platform**: a JSON POST with
   `Idempotency-Key: <submissionId>`, an `X-DILM-Signature: sha256=<hex>`
   HMAC of the body using the webhook secret, and a 10-second timeout.
   Skipped once `externalSyncStatus` is `synced`; every attempt adds one to
   `externalSyncAttempts`, and a failed one sets the status to `failed`.
   With no `JOB_PLATFORM_WEBHOOK_URL` configured it is left `pending`.

The three steps run independently, so a job-platform outage doesn't hold
back the emails. If any of them fails, the handler throws; SQS makes the
message visible again after the visibility timeout (6 × the 60s function
timeout) and redelivers it. The next attempt skips whatever already
succeeded. After 5 failed receives the message moves to the CV dead-letter
queue. A missing `recruiterEmail` counts as a failure, so a tenant without
one sends its applications to the DLQ rather than dropping the recruiter
email silently.

The consumer runs with a single database connection
(`databasePoolOptions("cv-consumer")`), processes one message per
invocation, and at most 2 invocations run at once. That keeps Aurora's
connection count predictable. These numbers live as `CV_CONSUMER_*` /
`CV_QUEUE_*` constants in `packages/shared-types`. The handler imports only
the Payload config, not the Next.js admin app, so it bundles on its own.

The webhook payload and header names are provisional until the job
platform's contract (endpoint, auth scheme, payload schema, résumé
hand-off) is agreed; see the `TODO(job-platform contract)` in
`cv-intake/webhook.ts`.

To exercise the whole flow locally against the Docker stack:

```bash
pnpm --filter cms seed:tenants     # once
pnpm --filter cms verify:cv-intake
```

It puts a résumé in the private MinIO bucket and starts a request-capture
server as the webhook, which fails its first call. It then hands the
consumer the same synthetic SQS message three times. It checks for one
record, one applicant and one recruiter email in Mailpit, and exactly one
accepted, correctly signed webhook call, then cleans up. The emails stay in
Mailpit (http://localhost:8025) for you to read.

**Sample applications.** To see the CV list with realistic, varied data:

```bash
pnpm --filter cms seed:cv-samples              # add or refresh the samples
pnpm --filter cms seed:cv-samples -- --remove  # take them out again
```

It writes 90 applications per tenant (270 in all). For each tenant, 80
cover every combination of status (received, reviewed, shortlisted,
rejected), job-platform sync (pending; synced first try or after retries;
failed once or five times) and notification email (none, applicant only,
recruiter only, both). Ten more are edge cases: an application from two
minutes ago and one from a year ago, a very long name, a one-word name,
an apostrophe, accents, a very long email, a long job title, a sync that
failed twelve times and a non-Indonesian phone number. Every sample has a
`submissionId` starting with `seed-cv-`, and each run deletes those
before writing, so re-running replaces the set and never touches real
submissions. Emails use `example.com` and the résumé keys point at no real
file. It refuses to run unless `RUNTIME_CONFIG_SOURCE=env`, so it can't
reach staging or production.

## Career application submit

The website half of the CV intake lives in `apps/web/src/forms/career`. The
browser posts the form to `/api/forms/career/presign`, uploads the file with
the returned short-lived `PUT` URL straight to the private bucket under
`cv/<tenant>/`, then posts to `/api/forms/career/apply`, which puts the `cv`
message on the CV queue. Both handlers take the tenant from the request host,
never from the body, and log no submitted value. A filled honeypot field gets
the normal success answer and nothing is signed or queued.

- Files: PDF, DOC or DOCX up to 5 MB. The URL expires after 5 minutes and is
  bound to the declared type and exact size.
- Upload token: presign returns an HMAC over the tenant, submission id,
  content type, object key and a 30-minute expiry. Apply requires it and
  answers `expired` otherwise; the browser then uploads again by itself,
  once. The secret is the `CV_UPLOAD_SECRET` parameter under
  `/dilm/<stage>/`, which only the web function may read.
- Job: the browser sends the job's id and the page's language. Apply reads the
  title from `/api/site/jobs/<id>`, uncached, and refuses a job that is not
  published for that tenant. So apply waits on the CMS, and answers 503 if it
  cannot.
- Visitor text in emails: `applicantName` takes letters, spaces and name
  punctuation only, and nothing that reads as a link: a scheme, `www.`, `@`, or
  a dotted word that ends in a listed domain ending or has `/` after it.
  Names such as `Muh.Yusuf` pass; `B.Com` without a space is refused.
- Cover letter: required, up to 4000 characters, line breaks kept, and sent
  with the other fields in the queue message. The CMS stores it on the
  submission and shows it on the application screen. It is not put in emails
  or in the job-platform webhook payload. Applications queued before this
  field existed fail validation at the consumer and end in the CV DLQ, so
  drain the queue before deploying.
- `createCareerMachine(careerServices())` drives validate, presign, upload,
  enqueue and received, with retry, and cancel up to the moment the
  application is queued.
- The consumer sends no email and calls no webhook until the CV object
  exists. A message without one still saves the record and its consent, then
  fails: SQS redelivers it, it ends in the CV DLQ and the DLQ alarm fires. If
  the file is restored, redriving the message sends what is outstanding.
- The web function has `s3:PutObject` on the `cv/` prefix and
  `sqs:SendMessage` on the CV queue. It cannot read the bucket.
- The bucket's CORS rule allows `PUT` from the tenant domains and the
  `TENANT_HOST_ALIASES` hosts over HTTPS.
- Settings: `S3_PRIVATE_BUCKET` and `CV_QUEUE_URL` (set by SST; for local
  runs take them, `CV_UPLOAD_SECRET` and the `S3_*` / `SQS_*` values from
  `.env.example` and start the queue with
  `docker compose --profile queue up -d`). `S3_PRIVATE_BUCKET` is also needed
  when the web app is built, for the Content-Security-Policy.

**What abuse is still possible.** Nothing limits the request rate yet, and the
honeypot stops only naive bots. A script that walks all three steps with a
tiny file can make the site send one confirmation to any address, and one
notification to the recruiter, per run: the text is the fixed template, a real
job title and a name of up to 120 characters that cannot hold a link or a
number but can hold words. That costs SES reputation and storage. A bare domain
with an unlisted ending and no `/` also passes the name check. Skipping the
upload sends no email but leaves a record and a DLQ message. Replaying one
token cannot create a second record, though replays that arrive together may
repeat an email.

Every path under `/api/forms/` is meant to sit behind the single Cloudflare
rate-limiting rule.
TODO(DILM-9): create that rule once Cloudflare is set up.

## Contact inquiry submit

The website half of the contact form is `apps/web/src/forms/contact`. The
browser posts JSON (`fields`, `locale`, `consent`, `policyVersion`) to
`/api/forms/contact`. The handler takes the tenant from the request host,
creates the `submissionId`, puts the `contact` message on the CV queue and
answers as soon as the queue accepts it. It waits on neither the CMS nor the
database. It shares the honeypot, body limit and logging rules of the career
submit, and needs only `CV_QUEUE_URL` and the `SQS_*` values locally.

- Validation is `checkContactInquiry` in `packages/shared-types`: all five
  fields required, the `CONTACT_FIELD_LIMITS` lengths, the CMS email rule, and
  no control characters (`message` keeps tabs and line breaks), so the
  consumer can save whatever the website accepted.
- Visitor text in emails: the sender confirmation carries `fullName` only,
  which follows the same no-link, no-number rule as the applicant name. The
  message is not repeated back. All five fields go to the tenant's
  `contactEmail`, with Reply-To set to `workEmail`.

**What abuse is still possible.** Nothing limits the request rate yet, and the
honeypot stops only naive bots. One request can send the fixed confirmation,
with a name of up to 120 characters, to any address, and one notification to
the tenant's contact inbox. That notification holds free text, including
links, so treat it as untrusted mail. A script can flood the inbox, the
database and the SES quota. `policyVersion` is taken from the request and is
not checked against the CMS.

TODO(DILM-9): cover `/api/forms/` with the Cloudflare rate-limiting rule.

## Page model plugins

`apps/cms/src/pageModel.ts` registers the nested-docs, SEO and redirects
plugins (Architecture Decisions §11). Their `collections` list is
`PAGE_COLLECTIONS`, empty until the page collections land.

- **SEO.** The `meta` group holds `title`, `description` and `image` (an
  upload to `media`), each localized. When a page leaves one empty, the read
  side falls back to the same field on the tenant's `tenant-settings`
  `defaultSeo` group (`title`, `description`, `ogImage`), in the same locale.
- **Redirects.** `apps/cms/src/redirects.ts` shapes the `redirects`
  collection: `from`, `to` (the `link` field without link text), `tenant`
  (empty means all three sites), `locale` (`en` or `id`) and `origin`
  (`auto` or `manual`, read-only in the admin). `tenant`, `locale` and `from`
  are unique together. The collection is deliberately outside the
  multi-tenant plugin because that plugin makes `tenant` required.
- **Access (TRD-PM FR-PM-57).** A Tenant Editor creates, updates and deletes
  only `manual` rows of their own tenant. Rows with no tenant, and `auto`
  rows, are writable by Super Admins only. Signed-in members read their
  tenant's rows plus the global ones; signed-out callers read every row,
  because the public site resolves redirects with no user.

## Publishing and the site refresh

`apps/cms/src/publishRevalidation.ts` tells the revalidator what a live
change touched (TRD-PM 4.10 tags and purge targets); until DILM-32 the
logging stub receives it. A failed refresh never undoes the save: it is
logged and recorded as `failed` in the hidden `refresh-status` collection,
which `refreshMessage` turns into the PB-05 wording. That row is written on
its own connection, outside the editor's transaction, so even a missing table
or a racing writer cannot roll the save back.

**Always pass `_status` or `draft: true`.** On collections with drafts
(pages, shared pages, products, solutions, jobs, posts and both template
collections), a Local API or REST update with neither, on a published
document that has a newer draft, starts from that draft and so silently
inherits the draft status and unpublishes the document (Payload 3.90). The
admin always sends `_status`, so editors are not affected; scripts and
integrations must send it themselves.

## Reading a content URL

`getRoute(tenant, locale, path)` in `apps/web` reads
`GET /api/site/route?tenant&locale&path` and answers `null` when nothing lives
at the path, or when a record has no published detail template (the CMS logs
that one). The answer holds the document, the blocks to render, the tags to
revalidate it by, and a context: `links` maps `collection:id` to the address of
every page and record the blocks may show. A hand-picked record with no
address is left out of its list. Sections set to `latest` or `all`, and the
job listing, arrive with their cards in `items`: published records with an
address only. Product and solution lists hold up to 100 records from every
company in their set order; job and post lists hold the viewed company's own,
newest first, without the record being read. The post listing carries no
records yet.

A post and any page with a Publication hero get the company's Publication page
in `context.publicationPage` (`label` and `href`), for the "All" tab; a post's
breadcrumbs start with it. When that page is unset or not published, the value
is `null` and the crumb is left out. A post also gets
`context.neighbours.previous` and `.next`: the company's published posts on
either side of it by published date, each `null` at the ends. Their addresses
are in `links`.

One page costs at most `SITE_ROUTE_MAX_READS` (13) database reads, however many
lists it has. Publishing, changing or removing a record refreshes the pages and
templates that list it, and a post change also refreshes the company's post
pages. Renaming or moving the Publication page reaches post and category pages
only at the daily cache expiry. A page is known to hold a list from the moment it is
saved with one, and a job that passes its closing date without a save stays on
cached pages until the daily cache expiry.

A draft read (`draft: true`) is never cached and needs `PREVIEW_SECRET` set to
the same value in both apps: the web client signs each request and the CMS
refuses one it can't verify.

## Component gallery and design check

`apps/web` has a development-only gallery at `/_ui` and a command that compares
it with the Figma reference packs:
`pnpm --filter @dilm/web design:check -- --targets <ids>`. How to register an
entry, what is checked, the report and the pack format are in
[apps/web/design-check/README.md](apps/web/design-check/README.md).

## Design tokens

`pnpm test` fails when `apps/web/src/styles/theme.css` and the committed Figma
variable export disagree. Re-export steps and the known differences are in
[apps/web/design-tokens/README.md](apps/web/design-tokens/README.md).

## Motion

Motion in `apps/web` is plain CSS driven by the `--motion-*` tokens in
`src/styles/theme.css`; there is no animation library. The utilities are in
`src/styles/motion.css`, and every duration is zero under
`prefers-reduced-motion`.

| Use on an element                | Effect                                                                     |
| -------------------------------- | -------------------------------------------------------------------------- |
| `data-reveal`                    | Fades in and rises 16 px the first time it scrolls into view               |
| `data-reveal-stagger`            | Its direct children do the same, 70 ms apart when they enter together      |
| `class="transition-interactive"` | Colour, shadow, opacity and transform changes transition on hover or focus |

One client island, `ScrollReveal`, mounted by the tenant layout, sets
`data-reveal-state`. Only elements that start below the viewport are hidden, so
server-rendered content is visible without JavaScript and nothing on screen
flickers. Do not nest one revealed element in another. Reveal is off under
reduced motion, in print, in the `/_ui/<target id>` entries and on any server
running in design-check mode (`DILM_UI_GALLERY=1`).

## Layout

```
apps/web/               Public Next.js site (SSR/ISR, multi-tenant routing, i18n shell)
apps/cms/               Payload CMS — admin UI, REST/GraphQL, Local API, CV consumer
packages/shared-types/  Shared TS types, including the CV queue message contract
packages/runtime-config/ Cached Secrets Manager / SSM loader shared by all Lambdas, env vars locally
packages/config/        Shared tsconfig / eslint / tailwind base configs
infra/                  SST app — every AWS resource is defined here
scripts/                Ops scripts (AWS/SES bootstrap, dev express database, Cloudflare IP refresh)
compose.yaml, docker/   Local development stack (Postgres, MinIO, Mailpit, ElasticMQ)
```

Every workspace package is private and unpublished. `packages/shared-types` and
`packages/runtime-config` are consumed straight from TypeScript source
(`exports` points at `src/index.ts`), so there is no build step between them and
the apps. Their relative imports are extensionless (`./config`, not
`./config.js`) because Turbopack, which compiles them inside `apps/cms`, does
not map a `.js` specifier to its `.ts` source.

`packages/config` is the single home for the shared base configs:

| Config     | Imported as                                             | Consumed by                  |
| ---------- | ------------------------------------------------------- | ---------------------------- |
| TypeScript | `@dilm/config/tsconfig/base.json` (via `extends`)       | root, `apps/web`, `apps/cms` |
| ESLint     | `@dilm/config/eslint/base` (flat config)                | root, `apps/web`, `apps/cms` |
| Prettier   | `@dilm/config/prettier/base` (flat config)              | root                         |
| Tailwind   | `@dilm/config/tailwind/base.css` (Tailwind v4 `@theme`) | `apps/web`, `apps/cms`       |

`apps/web` and `apps/cms` are placeholders holding the wiring only — the real
Next.js and Payload applications land in their own tickets, as does
`infra/sst.config.ts`, currently an empty app with the stages and region wired
up.

## Observability and cost guardrails

Every Lambda log group (Payload, CV consumer, rotation) keeps 1 month
(`LOG_RETENTION` in `infra/src/observability.ts`). Eight CloudWatch alarms per
stage, all in ap-southeast-3 with missing data treated as not breaching, post
to one SNS topic `dilm-<stage>-alarms`: CV dead-letter depth, Payload errors
and throttles, CV consumer errors, SES bounce and complaint rate (account
level), the job-platform webhook failure count (the CV consumer prints one
CloudWatch EMF line per failed call), and Aurora held at its 1 ACU maximum
for 30 minutes (Aurora stages only).

The subscriber comes from the deploy-time variable `ALARM_EMAIL` (repository
variable, wired into the three workflows). It is optional on `dev` and
`staging`, where the deploy logs that the topic has no subscriber; it is
required on `production`. Repository variables are not masked in a public
repo's logs, so the address appears in them. AWS emails a confirmation link
that must be clicked once.

Budgets exist once per account, not per stage:
`BUDGET_BASELINE_USD=.. BUDGET_CEILING_USD=.. BUDGET_EMAIL=.. scripts/bootstrap-budgets.sh`
(Backend Spec §15 figures, kept out of the repo). AWS Budgets is a global
service, so the CloudFormation stack lives in ap-southeast-3 and nothing of
ours exists in us-east-1.

## Deploying the CMS to staging

An ordered checklist that takes an empty AWS account to a running, verified CMS
on the `staging` stage. It links to the sections above for the details and only
adds what they do not say. Nothing in it needs you to read the code.

Two phases use the same list:

- **Phase 1, personal AWS account.** Everything below, with the shared SES
  sender (step 6) because the three tenant domains cannot be verified there.
- **Phase 2, client AWS account (DILM-40).** The same list again; "Phase 2
  differences" at the end says what changes. No data is copied between the two
  accounts.

Conventions: every command is copy-pasteable, the region is always
`ap-southeast-3` (Jakarta, UU PDP data residency) and the stage is always
explicit. `<angle brackets>` are values you fill in. "Expected" lines were
written from the code, not from a real deploy: nothing has been deployed yet,
so the first run is also the first proof. If an expected line differs, believe
the screen and fix the README afterwards.

### 0. What you are building, in plain words

`sst deploy` creates everything for one stage in one AWS account: a Postgres
database (Aurora), two S3 buckets for uploads, a queue for CV submissions, the
CMS itself as a Lambda function, a CloudFront address in front of it that only
your four IP addresses may open, and CloudWatch alarms. SST is the tool that
reads `infra/sst.config.ts` and makes AWS match it. CloudFormation is used for
the few things that exist once per account (login for GitHub, email
identities, budgets). Nothing else is created by hand.

### 1. Prerequisites

1. **Tools.** `nvm use && corepack enable && pnpm install`, plus the AWS CLI v2,
   `gh` (logged in), `jq`, `psql` (PostgreSQL client) and `openssl`.
2. **AWS credentials for the target account, human, not CI.** Sign in and
   point the shell at the profile (see "First run" for the `dilm-spike`
   shim and why it exists):

   ```bash
   aws login
   export AWS_PROFILE=dilm-spike
   export AWS_REGION=ap-southeast-3
   aws sts get-caller-identity
   ```

   Expected: JSON whose `Account` is the account you mean to deploy to. Read it
   twice: this is the check that stops you deploying to the wrong account. If it
   says the token expired, run `aws login` again.

3. **IAM permissions.** Two logins of the same account. The one-time
   CloudFormation scripts in step 3 (`bootstrap-aws.sh`, `bootstrap-ses.sh`,
   `bootstrap-budgets.sh`) and the SES identity commands in step 6 need an
   administrator-level login (`dilm-spike` above, after `aws login`). The
   deploy and everything after it run as the least-privilege IAM user
   `dilm-sam-staging`, which is refused CloudFormation, OIDC-provider and SES
   calls by design: put `AWS_PROFILE=dilm-spike` in front of just those
   commands. The least-privilege policy for phase 2 has been requested from the
   client and is not in this repo yet (see "Known gaps"). The CI deploy roles
   created in step 3 carry `PowerUserAccess`.
4. **Lambda concurrency quota.** A new or personal account is capped at 10
   concurrent Lambda executions. Check it:

   ```bash
   aws lambda get-account-settings --region ap-southeast-3 \
     --query 'AccountLimit.ConcurrentExecutions'
   ```

   Expected: `10` on a new account, usually `1000` on an established one. At
   10, the deploy still works: it skips the Payload reserved concurrency with
   a warning and throttles the admin API instead (4 requests a second), because
   AWS insists on keeping 10 unreserved. For the client account ask for more
   before the real run:

   ```bash
   aws service-quotas request-service-quota-increase --service-code lambda \
     --quota-code L-B99A9384 --desired-value 100 --region ap-southeast-3
   ```

   AWS decides in hours to days; check later with
   `aws service-quotas list-requested-service-quota-change-history-by-quota --service-code lambda --quota-code L-B99A9384 --region ap-southeast-3`.
   `100` is a suggestion, not a figure from the spec.

### 2. Decide the deploy-time settings

These are GitHub variables (repo, Settings, Secrets and variables, Variables)
that the workflows pass to `sst deploy`. **Variables are not masked.** The
repository is public, so every value below shows in plain text in the Actions
logs, and in the repository settings. Do not put anything secret in them.

| Variable                                          | Needed?                | Value                                                                                                                                                                                        |
| ------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_ALLOWED_IPS`                               | Required, every deploy | 1 to 4 single IPv4 addresses, comma-separated, e.g. `203.0.113.1,203.0.113.2`. On non-production stages `*` opens the admin to every IP (only the login protects it; production refuses `*`) |
| `ALARM_EMAIL`                                     | Optional on staging    | The address that receives alarms; AWS emails a confirmation link to click once                                                                                                               |
| `SES_SHARED_SENDER`, `SES_SHARED_SENDER_IDENTITY` | Phase 1 only, not prod | See step 6; leave unset on the client account                                                                                                                                                |
| `AURORA_BACKUP_RETENTION_DAYS`                    | Free-plan account only | `1`. The AWS Free plan refuses the 7-day default; production refuses less than 7                                                                                                             |

Set them with `gh` (or in the browser):

```bash
gh variable set ADMIN_ALLOWED_IPS --body "<ip1>,<ip2>,<ip3>,<ip4>"
gh variable set ALARM_EMAIL --body "<address>"
gh variable list
```

Find your own IP with `curl -s https://checkip.amazonaws.com`. If you work on a
home connection whose address changes, the admin stops opening for you: change
the variable and redeploy the whole stage (see "CMS admin entry and IP
allowlist"). For a local deploy, `export` the same names in your shell instead.

### 3. One-time account setup (human credentials, once per account)

1. **GitHub login to AWS and deploy roles.** Follow "One-time AWS bootstrap":

   ```bash
   ./scripts/bootstrap-aws.sh samsoec dilm-platform
   ```

   Expected: it prints the subject claim, then waits for CloudFormation, then
   the `dilm-github-deploy` role ARN (and the production one). Store it:

   ```bash
   gh secret set AWS_DEPLOY_ROLE_ARN --body "<dilm-github-deploy role ARN>"
   gh secret set AWS_DEPLOY_ROLE_ARN --env staging --body "<dilm-github-deploy role ARN>"
   gh secret set AWS_DEPLOY_ROLE_ARN --env production --body "<dilm-github-deploy-production role ARN>"
   ```

   The repo-level one serves CI and staging; the `--env` ones are the
   environment secrets (create the environment first, see below). Set the
   production one only when you get to production.

   The `staging` GitHub Environment is created by GitHub the first time the
   staging workflow runs, or on purpose with
   `gh api -X PUT repos/samsoec/dilm-platform/environments/staging`. The
   `production` role ARN goes into a secret inside the `production`
   Environment, only when you get to production. If `AWS_DEPLOY_ROLE_ARN` is
   also set inside the `staging` Environment, that value wins. Undo:
   delete the `dilm-github-oidc` CloudFormation stack (only if nothing else in
   the account uses GitHub login).

2. **Budgets** (Backend Spec §15 figures, which are not in the repo):

   ```bash
   BUDGET_BASELINE_USD=<n> BUDGET_CEILING_USD=<n> BUDGET_EMAIL=<address> \
     ./scripts/bootstrap-budgets.sh
   ```

   Expected: a CloudFormation stack `dilm-budgets` in ap-southeast-3 and two
   budgets in the Budgets console. Whether CloudFormation in ap-southeast-3
   accepts a Budgets resource has never been tried: if the stack fails, note
   the error and tell the owner (see "Known gaps"); budgets are not needed for
   the rest of this list.

3. **Email identities and the `dilm-transactional` configuration set.**
   Run this on every account, including the personal one, because the
   configuration set (reputation metrics, suppression list) is created by this
   stack:

   ```bash
   ./scripts/bootstrap-ses.sh
   ```

   On the personal account the three tenant identities stay "pending"
   forever because you do not own the DNS. That is harmless: the stack is only
   there for the configuration set, and phase 2 creates its own on the client
   account. Do not add DNS records on the personal account. On the client
   account follow "After running the script" under "SES sending identities":
   add the printed DNS records, re-run `./scripts/bootstrap-ses.sh --status`
   until all three domains read `verified=True`, `dkim=SUCCESS`,
   `mail-from=SUCCESS`, then request production access (the sandbox only sends
   to verified recipients) and confirm the à-la-carte pricing plan in the SES
   console.

### 4. Before the first deploy

Phase 1: do step 6 (the shared sender) before 4.4, because the deploy bakes
the sender into the email permissions.

1. **Aurora engine version.** The cluster is pinned to
   `AURORA_ENGINE_VERSION` in `infra/src/database.ts` (16.15, the newest
   non-Limitless 16.x that `db.serverless` offered in ap-southeast-3 on
   2026-11-19). To move it, list what the region offers and change that
   constant through a pull request:

   ```bash
   aws rds describe-orderable-db-instance-options --engine aurora-postgresql \
     --db-instance-class db.serverless --region ap-southeast-3 \
     --query 'OrderableDBInstanceOptions[].EngineVersion' --output text \
     | tr '\t' '\n' | grep '^16\.' | sort -uV
   ```

2. **Delete a leftover `payload_app` secret.** An earlier flow created
   `dilm-<stage>-payload-app` with a script; the deploy now owns it and fails
   with "already exists" if it is there.

   **Only before the first deploy of this stage, and only if this stack did not
   create the secret. After a deploy, never delete it:** the stack owns it and
   rotation is attached to it, so deleting it takes the live app's database
   login down and leaves the stack out of step with AWS. After a deploy, if the
   secret is empty or its value is wrong, re-seed it with
   `scripts/db/create-payload-app-role.sh --stage staging` (safe to re-run);
   if it was deleted by hand, restore it with
   `aws secretsmanager restore-secret --secret-id dilm-staging-payload-app --region ap-southeast-3`
   when it is still in its recovery window, otherwise run
   `pnpm --filter infra exec sst refresh --stage staging`, redeploy and re-seed.
   `sst refresh` was not tried here.

   First confirm the account, since this deletes without a recovery window:

   ```bash
   aws sts get-caller-identity
   aws secretsmanager describe-secret --secret-id dilm-staging-payload-app \
     --region ap-southeast-3 --query Name
   aws secretsmanager delete-secret --secret-id dilm-staging-payload-app \
     --force-delete-without-recovery --region ap-southeast-3
   ```

   Expected: the first prints the name, or `ResourceNotFoundException` on a
   clean account (then skip the second command).

3. **Regenerate SST types and build the CMS bundle:**

   ```bash
   pnpm --filter infra exec sst install --stage staging
   pnpm --filter @dilm/cms build:open-next
   ```

   Expected: the second takes about a minute and ends without an error; the
   deploy refuses to run without the bundle.

4. **Preview the change** (exports the settings from step 2 first):

   ```bash
   export ADMIN_ALLOWED_IPS="<ip1>,<ip2>,<ip3>,<ip4>"
   export ALARM_EMAIL="<address>"
   export SES_SHARED_SENDER="<verified sender address>"   # phase 1 only, see step 6
   export SES_SHARED_SENDER_IDENTITY="<domain>"           # only if a verified domain covers the address; empty means use the address
   pnpm diff --stage staging
   ```

   Expected: a long list of resources to create (VPC, Aurora cluster, buckets,
   queues, the Payload Lambda, the CV consumer, CloudFront, eight alarms) and
   nothing to delete. A concurrency warning on a 10-limit account is normal.

### 5. First deploy

Pick one way. The local way gives the best error messages the first time.

**Local:**

```bash
pnpm deploy:staging
```

Expected: after several minutes (Aurora and CloudFront are the slow parts)
SST prints "Complete" and the outputs: `adminUrl` (the
`https://<id>.cloudfront.net` address), `cvQueueUrl`, `cvDeadLetterQueueUrl`,
`publicBucket`, `cvPrivateBucket`, `databaseHost`, `databaseMasterSecretArn`,
`alarmTopicArn`. Copy them somewhere; the checks below use them. If the output
scrolled away, the `adminUrl` is also the domain name of the CloudFront
distribution in the console.

**From GitHub:** push to `main` or run the workflow:

```bash
gh workflow run "Deploy staging"
gh run watch
```

The `Deploy` step prints the same outputs in the run log.

**The first migrate step is expected to fail (red).** The deploy creates the
`dilm-staging-payload-app` secret empty, and the migration step refuses to run
until it has a value. Seed it from a machine whose IP the database accepts
(the database security group is open on 5432), then re-run:

```bash
scripts/db/create-payload-app-role.sh --stage staging
```

Expected: about 15 seconds of waiting while the paused database wakes, then a
line saying the role and secret are ready. Re-running it is safe and resets the
password. If it says "deploy the stage first", the deploy did not finish.
In GitHub, then use "Re-run failed jobs" (or `gh run rerun <run-id> --failed`).
A local deploy has no migrate step; `bootstrap-cms.sh` in step 8 runs the
migrations, but it also needs this role script to have run first.

Undo: step 11 (teardown).

### 6. Shared email sender (phase 1)

Skip on the client account once its three domains verify.

1. Verify an address you can read, and every recipient while the account is in
   the SES sandbox (SES emails each of them a link to click):

   ```bash
   aws sesv2 create-email-identity --email-identity <sender address> --region ap-southeast-3
   aws sesv2 put-email-identity-configuration-set-attributes \
     --email-identity <sender address> --configuration-set-name dilm-transactional \
     --region ap-southeast-3
   aws sesv2 create-email-identity --email-identity <recipient address> --region ap-southeast-3
   ```

   Expected: `{}` or an identity JSON for each, then a verification email. The
   configuration set exists only after step 3.3.

2. Set the variable (`gh variable set SES_SHARED_SENDER --body "<sender address>"`)
   or the `export` in step 4.4, and redeploy. When a domain identity covers the
   address, also set `SES_SHARED_SENDER_IDENTITY` to that domain. See "Staging
   without the tenant domains" for what the CMS does with it. `production`
   refuses this setting.

### 7. Runtime secrets (SSM)

The deploy creates four encrypted parameters. You do not have to provide any of
them to get a working admin; two are generated, two are placeholders:

| Name under `/dilm/staging/`   | Type         | Who provides it                                                                      |
| ----------------------------- | ------------ | ------------------------------------------------------------------------------------ |
| `PAYLOAD_SECRET`              | SecureString | Generated at the first deploy. Replacing it signs every user out.                    |
| `PREVIEW_SECRET`              | SecureString | Generated at the first deploy. Not reachable from the admin on AWS yet (Known gaps). |
| `JOB_PLATFORM_WEBHOOK_URL`    | SecureString | Placeholder until the job-platform vendor gives the endpoint; you overwrite it.      |
| `JOB_PLATFORM_WEBHOOK_SECRET` | SecureString | Generated; share it with the vendor, or overwrite with theirs.                       |

Check they exist (names and types only, nothing is decrypted):

```bash
aws ssm get-parameters-by-path --path /dilm/staging/ --region ap-southeast-3 \
  --query 'Parameters[].[Name,Type]' --output text
```

Expected: four lines, all `SecureString`. Overwrite one with
`aws ssm put-parameter --name /dilm/staging/<NAME> --type SecureString --overwrite --value '<value>' --region ap-southeast-3`.
The deploy never reverts it. A running Lambda keeps the old value until it
starts cold, so redeploy (or wait) after changing one. Note the value then sits
in your shell history: prefix the command with a space or clear it after.

### 8. Bootstrap the CMS and open the admin

```bash
scripts/bootstrap-cms.sh --stage staging --email <your address> --generate-password
```

Add `--demo` only on a database you are happy to fill with demo content.
Expected: the AWS account id and region on screen first, then five steps
(migrate, tenants, Super Admin, and the demo steps if asked), and the password
shown once. Copy it into your password manager at once; it is also in the
terminal scrollback. Re-running changes nothing. Details, and what to do if you
are locked out, are in "Bootstrapping an empty CMS database".

Then open `<adminUrl>/admin` **from an allowlisted IP** and log in. The first
page load after the database slept can take up to half a minute; reload once.

### 9. Verification (what DILM-25 checks)

Run each check, compare with "Expected", and if it fails read "If it fails".
`<id>` is the CloudFront domain from `adminUrl`. Items 1 to 13 are the numbered
items of the CMS Definition of Done (TRD §8); the AWS side is below, and the
application behaviour is in the table that follows. Deployment Checklist §1.3
and Backend Spec §17 hold the same checks in the client's wording.

**9.1 Admin reachable only from the allowlist (DoD 1).**

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<id>.cloudfront.net/admin
curl -s -o /dev/null -w '%{http_code}\n' https://<id>.cloudfront.net/favicon.svg
```

- From an allowlisted IP: the first prints `200` or a `3xx` redirect to the
  login; the second prints `200`.
- From any other IP (a phone on mobile data, or a VPN): both print `403`.
- If it fails: an allowlisted IP getting `403` means the address changed, or
  IPv6 reached you; run `curl -4 -s https://checkip.amazonaws.com`, update
  `ADMIN_ALLOWED_IPS` and redeploy. A `502` or `504` the first time means the
  database was waking; retry.

**9.2 No way around CloudFront (direct `execute-api` is refused).**

```bash
API_ID=$(aws apigateway get-rest-apis --region ap-southeast-3 \
  --query "items[?name=='dilm-staging-admin'].id" --output text)
curl -s -o /dev/null -w '%{http_code}\n' \
  https://$API_ID.execute-api.ap-southeast-3.amazonaws.com/staging/admin
curl -s -o /dev/null -w '%{http_code}\n' -H 'x-api-key: not-the-key' \
  https://$API_ID.execute-api.ap-southeast-3.amazonaws.com/staging/admin
```

Expected: `403` twice, from every IP including the allowlisted ones. If it
prints `200`, the API key requirement is missing: stop and treat it as a
security fault.

**9.3 Database is TLS-only, and the app connects as `payload_app` (DoD 11).**
Reads the secret into environment variables (not onto the screen):

```bash
S=$(aws secretsmanager get-secret-value --secret-id dilm-staging-payload-app \
  --region ap-southeast-3 --query SecretString --output text)
export PGHOST=$(jq -r .host <<<"$S") PGPORT=$(jq -r .port <<<"$S") \
  PGUSER=$(jq -r .username <<<"$S") PGPASSWORD=$(jq -r .password <<<"$S") \
  PGDATABASE=$(jq -r .dbname <<<"$S")
unset S
PGSSLMODE=disable psql -c 'select 1'
PGSSLMODE=require psql -c "select a.usename, s.ssl from pg_stat_activity a join pg_stat_ssl s using (pid) where a.usename like 'payload_app%'"
unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE
```

Expected: the first is refused (an error about no encryption or
`no pg_hba.conf entry ... no encryption`); the second lists rows with
`usename` `payload_app` (or `payload_app_clone` after a rotation) and `ssl`
`t`. Open `/admin` once first so the Lambda has a connection. If the first
command succeeds, `rds.force_ssl` is not applied: check the cluster parameter
group `dilm-staging-*`. If `psql` cannot connect at all, your IP is blocked by
the database security group or the cluster is waking: retry after 20 seconds.
Count the rows (`select count(*)` over the same join) while you click around
and compare with the connection budget in Backend Spec §17 / Deployment
Checklist §1.3.

**9.4 Auto-pause and resume (DoD 11).** Leave everything idle for about 10
minutes, then:

```bash
aws cloudwatch get-metric-statistics --namespace AWS/RDS \
  --metric-name ServerlessDatabaseCapacity \
  --dimensions Name=DBClusterIdentifier,Value=dilm-staging-db \
  --start-time "$(date -u -v-30M +%Y-%m-%dT%H:%M:%SZ)" \
  --end-time "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  --period 300 --statistics Maximum --region ap-southeast-3 \
  --query 'sort_by(Datapoints,&Timestamp)[].Maximum'
```

Expected: the list ends in `0.0` (paused). On Linux use
`date -u -d '30 minutes ago' +%Y-%m-%dT%H:%M:%SZ`. Then reload `/admin`: the
first request is slow (up to about 25 seconds) and succeeds. If the capacity
never reaches 0, something keeps a connection open (a stray `psql` session, a
Lambda that did not close) and the "Aurora held at 1 ACU" alarm fires after 30
minutes.

**9.5 Secrets Manager holds only two secrets (DoD 12).**

```bash
aws secretsmanager list-secrets --region ap-southeast-3 \
  --query 'SecretList[].[Name,RotationEnabled]' --output text
```

Expected: exactly two lines, the names `rds!cluster-...` (the RDS-managed
master) and `dilm-staging-payload-app`. Judge by the count and the names:
the master secret usually also reports `True` for rotation because RDS rotates
it itself. Anything else is a leftover from an old flow; check what it belongs
to before deleting it.

**9.6 Manual rotation (the same checks for the 30-day schedule).**

```bash
aws secretsmanager rotate-secret --secret-id dilm-staging-payload-app --region ap-southeast-3
sleep 60
aws secretsmanager get-secret-value --secret-id dilm-staging-payload-app \
  --region ap-southeast-3 --query SecretString --output text | jq -r .username
```

Expected: the username flips from `payload_app` to `payload_app_clone` (run it
twice to see it flip back). Then reload `/admin` and save a page: the CMS keeps
working (one request right after the flip may fail; the next works). If the
username does not change, read the log group of the `dilm-staging-*` rotation
function in CloudWatch (region ap-southeast-3); each of the four steps logs,
and none logs a password. A `timeout` there means the function cannot reach
Aurora on 5432.

**9.7 The dead-letter queue alarm fires (DoD 8).**

```bash
aws sqs send-message --queue-url "<cvDeadLetterQueueUrl>" \
  --message-body '{"test":"dlq-alarm"}' --region ap-southeast-3
sleep 120
aws cloudwatch describe-alarms --alarm-name-prefix dilm-staging- \
  --region ap-southeast-3 --query 'MetricAlarms[].[AlarmName,StateValue]' --output table
```

Expected: eight `dilm-staging-*` alarms; the dead-letter one reads `ALARM`, the
SES ones may read `INSUFFICIENT_DATA` until the account has sent mail, and the
Aurora one is `OK`. If `ALARM_EMAIL` is set and its link was clicked, an email
arrives. Clean up: `aws sqs purge-queue --queue-url "<cvDeadLetterQueueUrl>" --region ap-southeast-3`
(the alarm returns to `OK` within a few minutes). If it never fires, check the
alarm exists in ap-southeast-3, not another region. Test the email path alone with
`aws sns publish --topic-arn "<alarmTopicArn>" --message test --region ap-southeast-3`.

**9.8 Buckets are private (DoD 6).**

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<cvPrivateBucket>.s3.ap-southeast-3.amazonaws.com/
aws s3api get-public-access-block --bucket <cvPrivateBucket> --region ap-southeast-3 \
  --query 'PublicAccessBlockConfiguration'
```

Expected: `403`, and four `true` values (repeat for `publicBucket`).

| DoD item | How to check                                                                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | 9.1, plus log in as the Super Admin from step 8: the three tenants are listed.                                                                                                                                  |
| 2, 3, 5  | In the admin, create an Editor and a Viewer for one tenant (Users). Log in as each: only that tenant's data shows, Editor can save, Viewer cannot, neither can manage users or tenants.                         |
| 4        | Fail five logins for a throwaway user: the account locks (clears after 10 minutes or a Super Admin unlocks it). No MFA prompt exists on purpose.                                                                |
| 6, 7     | Send a synthetic message to `cvQueueUrl` with `aws sqs send-message` (the body shape is the CV queue contract in `packages/shared-types/src/cv-queue.ts`). A `cv-submissions` record appears; 9.8 for the file. |
| 8        | 9.7, plus a malformed message: it lands in the dead-letter queue after 5 receives.                                                                                                                              |
| 9        | Upload a small PDF (under about 6 MB, see Known gaps) to an investor-relations document: the save succeeds.                                                                                                     |
| 10       | Use "Forgot password" for a verified recipient: the mail arrives from the shared sender (phase 1) or the tenant `noreply@` address (phase 2).                                                                   |
| 11       | 9.3 and 9.4.                                                                                                                                                                                                    |
| 12       | 9.5, plus `git log -p` shows no secrets and `aws ssm get-parameters-by-path` (step 7) shows only encrypted values.                                                                                              |
| 13       | Switch the admin language between `en` and `id`; adding a locale is an entry in `locales` in `apps/cms/src/localization.ts` (currently `en` and `id`).                                                          |

### 10. Cost note

A staging stack that is idle costs little: Aurora pauses after 5 idle minutes
and then bills only storage; Lambda, SQS, CloudFront and CloudWatch bill by
use. The standing costs are Aurora storage and backups, the S3 buckets,
Secrets Manager (two secrets), and the public IPv4 address the database uses.
Cost alarms come from step 3.2. Check the figure in the Billing console after
the first week; do not trust this paragraph for an amount.

### 11. Undo, teardown and rollback

**Warning: the next three commands destroy things.** Before each one, stop and:

1. Run `aws sts get-caller-identity` and confirm the account is the one you
   mean. Phase 2 puts the client account behind the same commands and the same
   stage names; `echo $AWS_PROFILE` must be the intended profile.
2. Confirm nobody needs the data. Removing a stage deletes its database.
3. For the `dev` express cluster `dilm-dev-db`: it holds the only copy of the
   dev data and deleting it is irreversible.

**Remove the staging stack** (disposable stage; the other stages are not
touched):

```bash
pnpm --filter infra exec sst remove --stage staging
```

Do not use `pnpm remove`: pnpm treats that as its own command, like `deploy`.
Expected: SST lists the resources it deletes and finishes. The account-level
stacks (`dilm-github-oidc`, `dilm-ses-identities`, `dilm-budgets`) stay. If a
later redeploy complains that the `dilm-staging-payload-app` secret is
"scheduled for deletion", run the force delete from step 4.2. `production` is
`protect: true` with `removal: "retain"`: `sst remove --stage production` will
not delete it and the database keeps a final snapshot; removing it is a
manual decision, never part of a routine.

**Remove the old `dev` stage** (no longer needed once staging runs):

```bash
pnpm --filter infra exec sst remove --stage dev
```

Then delete the express database cluster `dilm-dev-db`, which SST only
reads and so never deletes: in the RDS console choose it, Delete, and tick that
you do not need a snapshot. A CLI equivalent is `aws rds delete-db-cluster
--db-cluster-identifier dilm-dev-db --skip-final-snapshot --region
ap-southeast-3`; express clusters may need the console, not verified. The
Migrate dev workflow stops working afterwards.

**Roll back a bad release.** Redeploy the last good commit; the migrations
do not undo themselves:

```bash
git switch --detach <good commit>
pnpm --filter @dilm/cms build:open-next
pnpm deploy:staging
git switch main
```

Or, in GitHub, re-run the earlier successful "Deploy staging" run (a re-run
uses that run's commit). Rolling the code back does **not** roll the database
back: a migration that already ran stays. That is why every migration is
written expand-then-contract (see "Database migrations"): the previous code
still works on the new shape because the release only added things. A
migration that failed halfway leaves the new code live on the old schema:
fix forward, or redeploy the previous commit as above. A migration that
dropped or renamed data (a contract step) cannot be undone from this repo:
restore from the Aurora backups (7 days, point-in-time restore in the RDS
console into a new cluster) and move traffic by hand.

### 12. Phase 2 differences (client account, DILM-40)

Repeat steps 1 to 9 on the client account with these changes:

- **Credentials and role.** A new AWS profile for the client account (console
  access only so far; CLI access and the least-privilege policy were requested
  from the client). Run `bootstrap-aws.sh` there and replace
  `AWS_DEPLOY_ROLE_ARN` in GitHub (and in the `production` Environment) with
  the new role. The same GitHub repo then deploys to the new account, so move
  the secret only when you mean it to.
- **Quota.** Request the Lambda concurrency increase (step 1.4) before deploying.
  Without it the deploy works but is throttled.
- **SES.** No shared sender: leave `SES_SHARED_SENDER` unset and clear the
  variable. Run `bootstrap-ses.sh`, give the client the DNS records it prints,
  wait for verification, request production access, confirm the à-la-carte plan.
- **Budgets and alarms.** Run `bootstrap-budgets.sh` again there; set
  `ALARM_EMAIL` to the client's address.
- **No data is copied.** The new database is empty; run step 8 for it. Staging
  content from the personal account does not move; if needed, export and import
  it through the admin or a database dump by hand.
- Aurora minor and the `payload_app` secret are per account: step 4 applies in
  full, including deleting a leftover secret.

### Known gaps and decisions

Open items from the DILM-171 run that the maintainer should know about. None of
them blocks the checklist above; each needs a decision or a follow-up ticket.

- [ ] **Large IR PDF uploads.** A file near the 50 MB limit cannot pass through
      Lambda (about 6 MB request body) or API Gateway (10 MB). It needs Payload's
      S3 `clientUploads` (browser straight to S3) plus bucket CORS. No ticket yet.
      Images over 4 MB are refused with a message by design.
- [ ] **Preview secret on AWS.** The preview link reads `PREVIEW_SECRET` from the
      process environment inside a client component, which does not exist on
      Lambda. It needs a server-side approach.
- [ ] **API-key-only protection of the origin.** The API Gateway is protected by
      a shared key sent by CloudFront, weaker than the old IP policy: a leaked
      key reaches the Lambda from any IP. Stronger options were not built.
- [ ] **CloudFront `PriceClass_100` and data residency.** It serves only North
      America and Europe edges, so admin responses may transit foreign edge
      locations for Indonesian viewers. Whether that is acceptable under UU PDP
      (Backend Spec §3.7) is the owner's call; `PriceClass_All` is the alternative.
- [ ] **Migrate after deploy.** One `sst deploy` cannot hold traffic back, so the
      order is deploy, then migrate; a failing migration leaves new code on the
      old schema. Accept this with expand-then-contract migrations, or split the
      deploy (not built).
- [ ] **Budgets in ap-southeast-3.** Not verified that CloudFormation there
      supports the Budgets resource, and the baseline and ceiling figures
      (Backend Spec §15) and the alarm thresholds were not available to the
      executor: confirm them.
- [ ] **Deploy roles carry `PowerUserAccess`.** Narrowing them (for example to the
      `payload_app` secret, no `rds-db:connect`) is a follow-up; the client's
      least-privilege policy is not in this repo.
- [ ] **`seed:tenants` overwrite and abort.** Re-running the bootstrap updates a
      tenant whose name, domain, default locale or brand colour was edited in the
      admin, and exits with an error on an unexpected tenant before the admin is
      created. Do not re-run the bootstrap on staging after editors have changed
      tenants.
- [ ] **Layout seed oddity.** On one scratch run `--demo` printed no layout lines
      the first time and created all six headers and footers the second time. Not
      reproduced; re-run `--demo` on a fresh database and count rows after run 1.
- [ ] **Bootstrap local guard.** With `BOOTSTRAP_ENV_FILE` the guard reads a
      different file than the child commands; follow-up recommended. A local
      `payload run` seed on a password-auth database can time out on the pull of
      the schema.
- [ ] **Allowlisted IPs in public logs.** Repository variables are not masked, so
      the four IPs, `ALARM_EMAIL` and the shared sender show in Actions logs.
      Accepted so far; moving them to secrets is the owner's decision.

## CI/CD

| Workflow                | Trigger         | Does                                                                           |
| ----------------------- | --------------- | ------------------------------------------------------------------------------ |
| `ci.yml`                | PR → `main`     | Lint, typecheck, test, `sst diff --stage staging`, Payload migrations check    |
| `deploy-staging.yml`    | Push to `main`  | `sst deploy --stage staging`                                                   |
| `deploy-production.yml` | Manual dispatch | `sst deploy --stage production`, behind the environment approval               |
| `migrate-dev.yml`       | Manual dispatch | `payload migrate` against the dev express cluster, signed in with an IAM token |

Both deploy workflows run `scripts/ci/migrate-deployed.sh` right after
`sst deploy`: the runner connects to Aurora's public endpoint over TLS as
`payload_app` (Backend Spec §8.1, §13). See "Database migrations" for what
that order means for a failing migration.

## Runtime config on AWS

With `RUNTIME_CONFIG_SOURCE=aws` (the default), `loadRuntimeConfig` builds the
same `RuntimeConfig` as the env source from three places, once per cold start
(`getRuntimeConfig()` caches the promise in module scope, so there is never a
Secrets Manager or SSM call on the request path):

- SST linkables, read from the `SST_RESOURCE_<Name>` variables SST injects
  into a linked function: `Database` (the `payload_app` secret ARN, or the
  IAM endpoint on dev), `PublicBucket`, `CvPrivateBucket`, `EmailSender`,
  `RuntimeConfigParameters` and, once it exists, `CvQueue`.
- SSM `SecureString` parameters (standard tier) under `/dilm/<stage>/`:
  `PAYLOAD_SECRET`, `PREVIEW_SECRET`, `JOB_PLATFORM_WEBHOOK_URL`,
  `JOB_PLATFORM_WEBHOOK_SECRET`, fetched in one `GetParameters` call. SST
  creates them with a generated value (the webhook URL with a placeholder)
  and never reverts a value you change:
  `aws ssm put-parameter --name /dilm/staging/PAYLOAD_SECRET --type SecureString --overwrite --value ...`.
  Linking `RuntimeConfigParameters` grants `ssm:GetParameter(s)` on exactly
  those four ARNs.
- The `payload_app` secret, read by the database pool when
  `DATABASE_AUTH=secret`, cached per ARN for the life of the container.

### Rotation of the `payload_app` secret

Secrets Manager holds exactly two secrets: the RDS-managed master and
`dilm-<stage>-payload-app`. The deploy creates the second one empty, plus a
rotation Lambda (`infra/src/rotation/handler.ts`) and a 30-day rotation
schedule with `rotateImmediately: false`; the script above seeds the first
value (including `masterarn`, the superuser secret the Lambda reads). The
Lambda runs outside the VPC and reaches the public Aurora endpoint over TLS
verified against the bundled `ap-southeast-3` RDS CA, and it needs no reserved
concurrency. Rotation is alternating-users: it flips the login between
`payload_app` and `payload_app_clone` (a member of `payload_app`), so the
previous login keeps working for one more 30-day cycle.

Warm functions: the database pool reads the secret once per cold start. Its
`pg` client class (`rotationAwareClient` in `packages/runtime-config`) takes
the user and password from the latest cached secret for each new connection,
and on an authentication error (`28P01`/`28000`) it re-reads the secret, at
most once per 10 seconds, so the next connection uses the rotated login. That
one request fails and the next one works (it is not a literal retry); there is no per-request `GetSecretValue`. Alternating users
means this only matters for a container older than one rotation cycle.

Ownership: the clone is granted `payload_app` and has `ALTER ROLE ... SET ROLE
payload_app`, so after login every session acts as `payload_app` and tables
created through either login are owned by `payload_app`. Otherwise a migration
run after rotation 1 would create tables owned by the clone and ALTER/DROP
would fail after rotation 2. Checked on a scratch Postgres 16: logging in as
the clone, `current_user` is `payload_app` and a created table is owned by it.

Operating notes:

- A `dilm-<stage>-payload-app` secret left over from the earlier script flow
  makes the deploy fail with "already exists"; delete it (force, no recovery
  window) or `pulumi import` it first, then re-run the role script.
- `masterarn` inside the secret goes stale if the cluster is ever replaced,
  until the role script is re-run.
- Rotation sends `ALTER ROLE ... PASSWORD '<text>'` to the database, so keep
  `log_statement` off (`none`) in the cluster parameter group; do not enable
  `ddl` or `all`.

`rds-db:connect` is only granted by the `Database` linkable on `dev`.
