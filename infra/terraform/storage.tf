# Step 7 of the operational order.
# Bucket for assets/documents only. Never used for lesson videos or database
# backups of unbounded size (see infra handoff, sections 9 and 20).

resource "random_id" "assets_bucket_suffix" {
  byte_length = 4
}

resource "google_storage_bucket" "aprova_assets" {
  name          = "aprova-assets-${random_id.assets_bucket_suffix.hex}"
  location      = var.region
  storage_class = "STANDARD"
  force_destroy = false

  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"

  labels = var.labels
}

resource "google_storage_bucket_iam_member" "runtime_can_manage_objects" {
  bucket = google_storage_bucket.aprova_assets.name
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.runtime.email}"
}
