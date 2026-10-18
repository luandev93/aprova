# Step 1 of the operational order: least-privilege service accounts.
# Neither account is ever granted roles/editor or roles/owner.

resource "google_service_account" "runtime" {
  account_id   = "aprova-runtime"
  display_name = "APROVA runtime (Cloud Run / Compute Engine workloads)"
}

resource "google_service_account" "deploy" {
  account_id   = "aprova-deploy"
  display_name = "APROVA deploy (Cloud Build -> Artifact Registry -> Cloud Run)"
}

# --- runtime service account: only what the running app needs ---

resource "google_project_iam_member" "runtime_log_writer" {
  project = var.project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_project_iam_member" "runtime_metric_writer" {
  project = var.project_id
  role    = "roles/monitoring.metricWriter"
  member  = "serviceAccount:${google_service_account.runtime.email}"
}

# --- deploy service account: only what the CI/CD pipeline needs ---

resource "google_project_iam_member" "deploy_artifact_writer" {
  project = var.project_id
  role    = "roles/artifactregistry.writer"
  member  = "serviceAccount:${google_service_account.deploy.email}"
}

resource "google_project_iam_member" "deploy_run_developer" {
  project = var.project_id
  role    = "roles/run.developer"
  member  = "serviceAccount:${google_service_account.deploy.email}"
}

# Lets the deploy SA deploy Cloud Run revisions that run as the runtime SA,
# without granting deploy any broader project role.
resource "google_service_account_iam_member" "deploy_can_act_as_runtime" {
  service_account_id = google_service_account.runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${google_service_account.deploy.email}"
}
