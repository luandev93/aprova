# Step 2 of the operational order: VPC + subnet + Private Google Access.

resource "google_compute_network" "aprova_vpc" {
  name                    = "aprova-vpc"
  auto_create_subnetworks = false
  routing_mode            = "REGIONAL"
}

resource "google_compute_subnetwork" "aprova_subnet" {
  name          = "aprova-subnet"
  ip_cidr_range = var.subnet_cidr
  region        = var.region
  network       = google_compute_network.aprova_vpc.id

  # Lets the DB VM (no public IP) reach Google APIs (Secret Manager, Storage, etc.)
  # without needing an external address.
  private_ip_google_access = true
}
