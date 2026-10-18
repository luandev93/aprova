variable "project_id" {
  description = "GCP project ID for APROVA."
  type        = string
  default     = "aprova-33"
}

variable "region" {
  description = "Primary region. us-central1 chosen for Always Free / Free Tier eligibility."
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "Zone used for zonal resources (Compute Engine)."
  type        = string
  default     = "us-central1-a"
}

variable "subnet_cidr" {
  description = "CIDR range for the aprova-subnet."
  type        = string
  default     = "10.10.0.0/24"
}

variable "db_machine_type" {
  description = "Machine type for the PostgreSQL VM. e2-micro is Always Free eligible in us-central1."
  type        = string
  default     = "e2-micro"
}

variable "db_disk_size_gb" {
  description = "Boot disk size for aprova-db. 30GB pd-standard is within the Always Free monthly allowance."
  type        = number
  default     = 30
}

variable "api_image" {
  description = <<-EOT
    Container image for the aprova-api Cloud Run service. Defaults to a
    public placeholder so `terraform apply` succeeds before Cloud Build has
    published a real image to Artifact Registry. Real value looks like
    us-central1-docker.pkg.dev/aprova-33/aprova/api:<tag>.
  EOT
  type    = string
  default = "us-docker.pkg.dev/cloudrun/container/hello"
}

variable "web_image" {
  description = <<-EOT
    Container image for the aprova-web Cloud Run service. Same placeholder
    default as api_image; real value looks like
    us-central1-docker.pkg.dev/aprova-33/aprova/web:<tag>.
  EOT
  type    = string
  default = "us-docker.pkg.dev/cloudrun/container/hello"
}

variable "cloud_run_max_instances" {
  description = "Upper bound on Cloud Run instances per service, kept low as a cost guardrail."
  type        = number
  default     = 2
}

variable "labels" {
  description = "Common labels applied to resources that support them."
  type        = map(string)
  default = {
    app         = "aprova"
    environment = "production"
    managed_by  = "terraform"
  }
}
