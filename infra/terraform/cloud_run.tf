# Steps 9-10 of the operational order: Cloud Run services for the API and
# frontend. Cloud Build -> GitHub connection (step 9's other half) is
# deliberately NOT here: it requires one-time interactive OAuth in the
# Console (`gcloud builds connections create github` or the Console flow),
# which cannot be bootstrapped headlessly. See ../../cloudbuild.yaml for
# what the resulting trigger should run, and docs/infra-handoff.md for the
# manual runbook.
#
# Bootstrapping note: these services are defined with placeholder public
# images by default (see variables.tf) so `terraform apply` succeeds before
# a real application image exists in Artifact Registry. Once Cloud Build
# publishes the first real image, either re-apply with -var api_image=...
# (and web_image=...) or let the Cloud Build trigger's `gcloud run deploy`
# step update the running revision directly -- Terraform won't fight it as
# long as the image variable isn't reverted on a later apply.

resource "google_cloud_run_v2_service" "api" {
  name     = "aprova-api"
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.runtime.email

    scaling {
      min_instance_count = 0
      max_instance_count = var.cloud_run_max_instances
    }

    # aprova-db has no public IP (by design, see compute.tf). Direct VPC
    # egress puts the service's traffic inside aprova-subnet, which the
    # existing aprova-allow-internal firewall rule already permits -- no
    # Serverless VPC Access connector or new firewall rule needed.
    vpc_access {
      network_interfaces {
        network    = google_compute_network.aprova_vpc.id
        subnetwork = google_compute_subnetwork.aprova_subnet.id
      }
      egress = "PRIVATE_RANGES_ONLY"
    }

    containers {
      image = var.api_image

      ports {
        container_port = 8080
      }

      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.app_secrets["DATABASE_URL"].secret_id
            version = "latest"
          }
        }
      }

      env {
        name = "JWT_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.app_secrets["JWT_SECRET"].secret_id
            version = "latest"
          }
        }
      }
    }
  }

  labels = var.labels

  # The placeholder image is expected to differ from whatever Cloud Build
  # last deployed; don't let a routine `terraform apply` roll a live
  # revision back to the hello-world placeholder.
  lifecycle {
    ignore_changes = [template[0].containers[0].image]
  }
}

resource "google_cloud_run_v2_service" "web" {
  name     = "aprova-web"
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.runtime.email

    scaling {
      min_instance_count = 0
      max_instance_count = var.cloud_run_max_instances
    }

    containers {
      image = var.web_image

      ports {
        container_port = 8080
      }

      env {
        name  = "NEXT_PUBLIC_API_URL"
        value = google_cloud_run_v2_service.api.uri
      }
    }
  }

  labels = var.labels

  lifecycle {
    ignore_changes = [template[0].containers[0].image]
  }
}

# Public SaaS: real authentication/authorization is handled inside the
# application (Firebase ID token verified by the API), not by Cloud Run's
# own IAM invoker check -- so both services allow unauthenticated access.
resource "google_cloud_run_v2_service_iam_member" "api_public" {
  name     = google_cloud_run_v2_service.api.name
  location = google_cloud_run_v2_service.api.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_v2_service_iam_member" "web_public" {
  name     = google_cloud_run_v2_service.web.name
  location = google_cloud_run_v2_service.web.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}
