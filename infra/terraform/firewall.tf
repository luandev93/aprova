# Step 3 of the operational order.
#
# Hard rule from the infra handoff: PostgreSQL (5432) is never exposed to the
# public internet. There is intentionally no 0.0.0.0/0 -> tcp:5432 rule here.
# SSH is only reachable through Identity-Aware Proxy tunneling, never opened
# to the world either.

resource "google_compute_firewall" "allow_internal" {
  name    = "aprova-allow-internal"
  network = google_compute_network.aprova_vpc.id

  direction     = "INGRESS"
  source_ranges = [var.subnet_cidr]

  allow {
    protocol = "tcp"
  }
  allow {
    protocol = "udp"
  }
  allow {
    protocol = "icmp"
  }
}

resource "google_compute_firewall" "allow_iap_ssh" {
  name    = "aprova-allow-iap-ssh"
  network = google_compute_network.aprova_vpc.id

  direction = "INGRESS"
  # Google's fixed range for Identity-Aware Proxy TCP forwarding.
  # SSH only ever arrives through an IAP tunnel, never from the open internet.
  source_ranges = ["35.235.240.0/20"]

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }

  target_service_accounts = [google_service_account.runtime.email]
}
