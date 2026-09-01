# Step 4 of the operational order: the PostgreSQL VM.
#
# Critical rule from the infra handoff: this VM has NO public IP. There is no
# access_config block in the network interface below, which is what omits
# the external address. All access happens over the private network / IAP.

resource "google_compute_instance" "aprova_db" {
  name         = "aprova-db"
  machine_type = var.db_machine_type
  zone         = var.zone

  labels = var.labels

  boot_disk {
    initialize_params {
      image = "ubuntu-os-cloud/ubuntu-2204-lts"
      size  = var.db_disk_size_gb
      type  = "pd-standard"
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.aprova_subnet.id
    # Intentionally no access_config block: no external/public IP.
  }

  service_account {
    email  = google_service_account.runtime.email
    scopes = ["cloud-platform"]
  }

  # Installs Docker only. Bringing up the actual PostgreSQL container is a
  # separate, deliberate step (needs credentials pulled from Secret Manager
  # at runtime) and is intentionally NOT automated here to avoid ever baking
  # a database password into a startup script or into Terraform state.
  metadata_startup_script = <<-EOT
    #!/usr/bin/env bash
    set -euo pipefail
    if ! command -v docker >/dev/null 2>&1; then
      apt-get update
      apt-get install -y ca-certificates curl gnupg
      install -m 0755 -d /etc/apt/keyrings
      curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
      chmod a+r /etc/apt/keyrings/docker.asc
      echo \
        "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
        > /etc/apt/sources.list.d/docker.list
      apt-get update
      apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
    fi
    mkdir -p /opt/aprova
  EOT

  allow_stopping_for_update = true
}
