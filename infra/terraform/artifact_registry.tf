# Step 6 of the operational order.

resource "google_artifact_registry_repository" "aprova" {
  repository_id = "aprova"
  location      = var.region
  format        = "DOCKER"
  mode          = "STANDARD_REPOSITORY"
  description   = "Container images for the APROVA frontend/API (Cloud Run)."

  labels = var.labels
}
