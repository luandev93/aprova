# Step 8 of the operational order.
#
# Only the secret *containers* are created here. Actual values are never
# committed to this repository or entered into Terraform — they must be
# added out-of-band via `gcloud secrets versions add` or the Console, by
# whoever operates the project.

locals {
  app_secret_ids = [
    "DATABASE_URL",
    "JWT_SECRET",
  ]
}

resource "google_secret_manager_secret" "app_secrets" {
  for_each  = toset(local.app_secret_ids)
  secret_id = each.value

  replication {
    auto {}
  }

  labels = var.labels
}

resource "google_secret_manager_secret_iam_member" "runtime_can_read_secrets" {
  for_each  = google_secret_manager_secret.app_secrets
  secret_id = each.value.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}
