#!/usr/bin/env bash
set -euo pipefail

# Generates a production-numbered billing migration only after the live database
# passes the read-only preflight. It never applies a migration.
#
# Usage:
#   DATABASE_URL='postgres://...' bash ./apps/api/scripts/prepare-production-billing-migration.sh
#
# Output is written under /tmp by default so an operator can inspect/diff it
# before copying anything into the release branch.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PREFLIGHT_SQL="$ROOT_DIR/apps/api/db/production_billing_preflight.sql"
SOURCE_UP="$ROOT_DIR/apps/api/db/migrations/000022_billing_legal_access.up.sql"
SOURCE_DOWN="$ROOT_DIR/apps/api/db/migrations/000022_billing_legal_access.down.sql"
OUTPUT_DIR="${OUTPUT_DIR:-/tmp/aprova-billing-production-candidate}"

: "${DATABASE_URL:?DATABASE_URL is required}"
command -v psql >/dev/null || { echo "ERROR: psql not found" >&2; exit 1; }

printf '== APROVA billing production candidate ==\n'
printf '1/4 Running read-only preflight...\n'
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -X -f "$PREFLIGHT_SQL"

printf '2/4 Reading live migration state...\n'
STATE_LINE=$(
  psql "$DATABASE_URL" -X -At -F ' ' -v ON_ERROR_STOP=1 \
    -c "SELECT version::text, dirty::text FROM schema_migrations LIMIT 1"
)
read -r CURRENT_VERSION DIRTY <<<"$STATE_LINE"

if [[ -z "${CURRENT_VERSION:-}" || -z "${DIRTY:-}" ]]; then
  echo "ERROR: could not parse schema_migrations state: '$STATE_LINE'" >&2
  exit 2
fi

if [[ "$DIRTY" != "f" && "$DIRTY" != "false" ]]; then
  echo "ERROR: production migration state is dirty ($DIRTY); refusing to generate candidate." >&2
  exit 2
fi

if ! [[ "$CURRENT_VERSION" =~ ^[0-9]+$ ]]; then
  echo "ERROR: invalid schema migration version: $CURRENT_VERSION" >&2
  exit 2
fi

NEXT_VERSION=$((10#$CURRENT_VERSION + 1))
PADDED_VERSION=$(printf '%06d' "$NEXT_VERSION")

# Fail closed if the release branch already has the proposed number locally.
if compgen -G "$ROOT_DIR/apps/api/db/migrations/${PADDED_VERSION}_*.up.sql" >/dev/null; then
  echo "ERROR: migration number $PADDED_VERSION already exists in this checkout; reconcile release history first." >&2
  exit 3
fi

printf '3/4 Confirming target billing objects are absent...\n'
EXISTING=$(psql "$DATABASE_URL" -X -At -v ON_ERROR_STOP=1 -c "
SELECT string_agg(name, ', ' ORDER BY name)
FROM (VALUES
 ('legal_documents', to_regclass('public.legal_documents')),
 ('module_offers', to_regclass('public.module_offers')),
 ('purchase_orders', to_regclass('public.purchase_orders')),
 ('module_access_grants', to_regclass('public.module_access_grants')),
 ('legal_acceptances', to_regclass('public.legal_acceptances')),
 ('payment_webhook_events', to_regclass('public.payment_webhook_events'))
) AS t(name, obj)
WHERE obj IS NOT NULL;
")
if [[ -n "$EXISTING" ]]; then
  echo "ERROR: billing target objects already exist: $EXISTING" >&2
  exit 4
fi

printf '4/4 Generating candidate files (not applying them)...\n'
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"
cp "$SOURCE_UP" "$OUTPUT_DIR/${PADDED_VERSION}_billing_legal_access.up.sql"
cp "$SOURCE_DOWN" "$OUTPUT_DIR/${PADDED_VERSION}_billing_legal_access.down.sql"
sha256sum "$OUTPUT_DIR/${PADDED_VERSION}_billing_legal_access.up.sql" \
          "$OUTPUT_DIR/${PADDED_VERSION}_billing_legal_access.down.sql" > "$OUTPUT_DIR/SHA256SUMS"
cat > "$OUTPUT_DIR/STATE.txt" <<EOF
live_schema_version=$CURRENT_VERSION
live_dirty=$DIRTY
candidate_version=$NEXT_VERSION
generated_at_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)
source_up=apps/api/db/migrations/000022_billing_legal_access.up.sql
source_down=apps/api/db/migrations/000022_billing_legal_access.down.sql
EOF

printf '\nPASS: production-numbered candidate generated at %s\n' "$OUTPUT_DIR"
printf 'Candidate migration: %s_billing_legal_access\n' "$PADDED_VERSION"
printf 'No database writes were performed. Review STATE.txt and SHA256SUMS before integrating.\n'
