#!/usr/bin/env bash
set -euo pipefail

# Validates production compatibility and generates the canonical billing
# migration candidate from the live schema version. It never applies a migration.
#
# Usage:
#   DATABASE_URL='postgres://...' bash apps/api/scripts/prepare-production-billing-migration.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PREFLIGHT_SQL="$ROOT_DIR/apps/api/db/production_billing_preflight.sql"
SOURCE_UP="$ROOT_DIR/apps/api/db/migrations/000029_billing_legal_access.up.sql"
SOURCE_DOWN="$ROOT_DIR/apps/api/db/migrations/000029_billing_legal_access.down.sql"
OUTPUT_DIR="${OUTPUT_DIR:-/tmp/aprova-billing-production-candidate}"

: "${DATABASE_URL:?DATABASE_URL is required}"
command -v psql >/dev/null || { echo "ERROR: psql not found" >&2; exit 1; }

printf '== APROVA billing production candidate ==\n'
printf '1/4 Running read-only preflight...\n'
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -X -f "$PREFLIGHT_SQL"

printf '2/4 Reading live migration state...\n'
STATE=$(psql "$DATABASE_URL" -X -At -F '|' -v ON_ERROR_STOP=1 \
  -c "SELECT version::text, dirty::text FROM schema_migrations LIMIT 1")
IFS='|' read -r CURRENT_VERSION DIRTY <<< "$STATE"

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

if [[ "$PADDED_VERSION" != "000029" ]]; then
  echo "ERROR: live database expects migration $PADDED_VERSION, but this release candidate is canonicalized as 000029. Reconcile before release." >&2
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

printf '4/4 Staging canonical candidate files (not applying them)...\n'
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"
cp "$SOURCE_UP" "$OUTPUT_DIR/000029_billing_legal_access.up.sql"
cp "$SOURCE_DOWN" "$OUTPUT_DIR/000029_billing_legal_access.down.sql"
sha256sum "$OUTPUT_DIR"/* > "$OUTPUT_DIR/SHA256SUMS"
cat > "$OUTPUT_DIR/STATE.txt" <<EOF
live_schema_version=$CURRENT_VERSION
live_dirty=$DIRTY
candidate_version=29
generated_at_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)
source_up=apps/api/db/migrations/000029_billing_legal_access.up.sql
source_down=apps/api/db/migrations/000029_billing_legal_access.down.sql
EOF

printf '\nPASS: canonical production candidate staged at %s\n' "$OUTPUT_DIR"
printf 'Candidate migration: 000029_billing_legal_access\n'
printf 'No database writes were performed. Review STATE.txt and SHA256SUMS before applying in a restored clone.\n'
