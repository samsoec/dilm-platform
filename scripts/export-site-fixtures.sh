#!/bin/sh
set -eu

usage() {
  cat <<'USAGE'
Usage: scripts/export-site-fixtures.sh

Rebuilds the website's saved CMS answers from seed data, in one command:

  1. creates an empty scratch database and public bucket (dropped again at the
     end), so ids are the same every run and local dev data is never touched
  2. migrates it and runs seed:tenants, seed:layout and seed:pages
  3. saves the /api/site/route answers for the built pages, the layout, the
     site messages, the investor documents of those blocks and the post listing
     states (first page, page 2, a search for "DILM" and a
     search for "zzz" without results) of every company and language into
     apps/web/src/content/fixtures (committed)
  4. copies the images those answers name into apps/web/public/media
     (gitignored), where fixture mode serves them from

The seed uses the images exported from Figma in docs/design/figma/assets/images
(gitignored; FIGMA_ASSETS_DIR overrides) and plain placeholders of the same
size where one is missing. The committed JSON is the same either way. Never
commit apps/web/public/media: the images may not be published.

Needs `docker compose up -d` and a root .env copied from .env.example.
USAGE
}

case "${1:-}" in
  -h | --help)
    usage
    exit 0
    ;;
esac

cd "$(dirname "$0")/.."

SCRATCH=dilm_fixture_export
OWNER=payload_app

export RUNTIME_CONFIG_SOURCE=env
export DATABASE_AUTH=password
export DATABASE_HOST=localhost
export DATABASE_NAME="$SCRATCH"
export DATABASE_USER="$OWNER"
export DATABASE_PASSWORD=payload_app
export DATABASE_SSL=false
export S3_PUBLIC_BUCKET=dilm-fixture-export
export S3_ENDPOINT=http://localhost:9000
export NO_COLOR=1

LOG="${TMPDIR:-/tmp}/dilm-export-site-fixtures.log"


admin_sql() {
  docker compose exec -T postgres psql -q -v ON_ERROR_STOP=1 -U postgres \
    -d postgres "$@"
}

bucket_sh() {
  docker compose run --rm -T --entrypoint /bin/sh minio-buckets -c "$1"
}

cleanup() {
  admin_sql -c "DROP DATABASE IF EXISTS $SCRATCH" >/dev/null 2>&1 || true
  bucket_sh "mc alias set local http://minio:9000 \"\$S3_ACCESS_KEY_ID\" \"\$S3_SECRET_ACCESS_KEY\" && mc rb --force local/$S3_PUBLIC_BUCKET" >/dev/null 2>&1 || true
}

count() {
  docker compose exec -T postgres psql -tA -U postgres -d "$SCRATCH" \
    -c "select count(*) from $1" 2>/dev/null
}

migrated() {
  [ "$(count payload_migrations)" = "$(ls apps/cms/src/migrations/2*.ts | wc -l | tr -d ' ')" ]
}

tenants_seeded() { [ "$(count tenants)" = 3 ]; }

layout_seeded() { [ "$(count footer)" = 3 ]; }

pages_seeded() { [ "$(count jobs)" = 30 ]; }

exported() {
  [ "$(find apps/web/src/content/fixtures -name '*.*.ts' -newer "$STARTED" | wc -l | tr -d ' ')" = 6 ] &&
    grep -q "fixture files" "$LOG"
}

step() {
  NAME="$1"
  CHECK="$2"
  shift 2
  for ATTEMPT in 1 2 3; do
    if ! "$@" >"$LOG" 2>&1 </dev/null; then
      break
    fi
    if "$CHECK"; then
      echo "ok    $NAME"
      return 0
    fi
    echo "again $NAME stopped without finishing (attempt $ATTEMPT)"
  done
  echo "FAIL  $NAME, full output: $LOG"
  tail -n 30 "$LOG" | sed 's/^/      /'
  exit 1
}

trap cleanup EXIT
cleanup

admin_sql -c "CREATE DATABASE $SCRATCH OWNER $OWNER"
docker compose run --rm -T -e S3_PUBLIC_BUCKET="$S3_PUBLIC_BUCKET" minio-buckets >"$LOG" 2>&1
echo "ok    scratch database and bucket"
step migrate migrated pnpm --filter @dilm/cms payload migrate
export PAYLOAD_MIGRATING=true
step seed-tenants tenants_seeded pnpm --filter @dilm/cms seed:tenants
step seed-layout layout_seeded pnpm --filter @dilm/cms seed:layout
step seed-pages pages_seeded pnpm --filter @dilm/cms seed:pages
STARTED=$(mktemp)
step export exported pnpm --filter @dilm/cms export:fixtures
grep "fixture files" "$LOG" | tail -n 1
pnpm exec prettier --write --log-level warn apps/web/src/content/fixtures
rm -f "$STARTED"
