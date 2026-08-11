output "api_url" {
  description = "Set this as BACKEND_URL in the Vercel project."
  value       = aws_apigatewayv2_api.api.api_endpoint
}

output "runtime_secret_arn" {
  description = "Secret that must receive DATABASE_URL, INTERNAL_API_KEY, and BUILD_SIGNING_SECRET."
  value       = aws_secretsmanager_secret.runtime.arn
}

output "builder_repository_url" {
  description = "ECR repository to push the build-server image to."
  value       = aws_ecr_repository.builder.repository_url
}

output "artifact_bucket" {
  value = aws_s3_bucket.artifacts.id
}

output "builder_cluster" {
  value = aws_ecs_cluster.builders.name
}

output "builder_task_definition" {
  value = aws_ecs_task_definition.builder.family
}
