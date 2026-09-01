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

variable "labels" {
  description = "Common labels applied to resources that support them."
  type        = map(string)
  default = {
    app         = "aprova"
    environment = "production"
    managed_by  = "terraform"
  }
}
