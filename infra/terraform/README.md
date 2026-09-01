# APROVA — Terraform (Google Cloud foundation)

**Status: applied to `aprova-33` on 2026-09-01** (via `terraform apply` run
from Cloud Shell, authenticated as the project owner — no service account
key involved). This module remains the source of truth; re-running
`terraform plan` should show no changes unless something drifted.

Codifies steps 1–8 of the operational order defined in
[`docs/infra-handoff.md`](../../docs/infra-handoff.md):

1. IAM — `iam.tf`
2. VPC — `network.tf`
3. Firewall — `firewall.tf`
4. Compute Engine (`aprova-db`) — `compute.tf`
5. ~~PostgreSQL~~ — deliberately **not** automated here (see below)
6. Artifact Registry — `artifact_registry.tf`
7. Cloud Storage — `storage.tf`
8. Secret Manager — `secret_manager.tf`

Steps 9 (Cloud Build/GitHub connection) and 10 (Cloud Run service) are
intentionally left out of this module:

- Connecting Cloud Build to `luandev93/aprova` requires a one-time GitHub
  App authorization done interactively in the Console (or `gcloud builds
  connections`), it can't be bootstrapped headlessly here.
- A real Cloud Run service needs an application image. Add it once the
  application repo/container is ready — either as a new `cloud_run.tf` in
  this module or in its own deploy pipeline.

Step 11 (Monitoring dashboards/alerts) is also left for later, once there's
a running workload worth alerting on.

## What this does *not* do

- It does not install or configure PostgreSQL itself. `aprova-db`'s startup
  script only installs Docker. Standing up the PostgreSQL container and
  wiring its credentials from Secret Manager is a deliberate follow-up step
  — never something to bake into a startup script or Terraform state.
- It does not create `DATABASE_URL` / `JWT_SECRET` secret **values**, only
  the empty Secret Manager containers. Populate real values out-of-band:

  ```sh
  printf '%s' 'postgresql://...' | gcloud secrets versions add DATABASE_URL --data-file=-
  ```

## Prerequisites

- `gcloud auth application-default login` (or a service account key) with
  permission to manage the `aprova-33` project. Cloud Shell already
  satisfies this if you're logged in as the project owner.
- The APIs listed in the infra handoff must already be enabled — this
  module does not enable APIs itself. Note: `terraform apply` also needs
  the **Cloud Resource Manager API** enabled (`gcloud services enable
  cloudresourcemanager.googleapis.com --project=aprova-33`) to manage IAM
  bindings; it wasn't in the original manually-enabled list and had to be
  turned on mid-apply the first time.

## Usage

```sh
cd infra/terraform
terraform init
terraform plan   # review before applying — this creates real, billed resources
terraform apply
```

Apply incrementally if you want to match the handoff's "don't create
everything at once" rule, e.g.:

```sh
terraform apply -target=google_service_account.runtime -target=google_service_account.deploy
terraform apply -target=google_compute_network.aprova_vpc -target=google_compute_subnetwork.aprova_subnet
terraform apply -target=google_compute_firewall.allow_internal -target=google_compute_firewall.allow_iap_ssh
terraform apply -target=google_compute_instance.aprova_db
terraform apply
```

## Cost / Free Tier notes

- `e2-micro` in `us-central1` + 30GB `pd-standard` boot disk stays within
  the Compute Engine Always Free allowance as long as it's the only
  always-on instance.
- The Cloud Storage bucket starts empty; stay under the 5GB-month Always
  Free allowance (see handoff section 9/27) as usage grows.
- No Cloud Run service or Cloud SQL instance is created by this module, so
  neither's free tier accounting applies yet.
- Nothing here bypasses the `GLOBAL-LINIA` budget alert — it's a
  notification, not a spending cap, so keep watching actual billing.
