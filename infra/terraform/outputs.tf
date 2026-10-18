output "vpc_self_link" {
  value = google_compute_network.aprova_vpc.self_link
}

output "subnet_self_link" {
  value = google_compute_subnetwork.aprova_subnet.self_link
}

output "runtime_service_account_email" {
  value = google_service_account.runtime.email
}

output "deploy_service_account_email" {
  value = google_service_account.deploy.email
}

output "aprova_db_instance_name" {
  value = google_compute_instance.aprova_db.name
}

output "aprova_db_internal_ip" {
  value = google_compute_instance.aprova_db.network_interface[0].network_ip
}

output "artifact_registry_repository" {
  value = google_artifact_registry_repository.aprova.name
}

output "assets_bucket_name" {
  value = google_storage_bucket.aprova_assets.name
}

output "api_url" {
  value = google_cloud_run_v2_service.api.uri
}

output "web_url" {
  value = google_cloud_run_v2_service.web.uri
}
