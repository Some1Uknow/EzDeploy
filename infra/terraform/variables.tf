variable "aws_region" {
  description = "AWS region for Lambda, ECS, ECR, and S3."
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Deployment environment label."
  type        = string
  default     = "beta"
}

variable "builder_image_tag" {
  description = "Immutable or release tag for the builder image."
  type        = string
  default     = "beta"
}

variable "monthly_budget_usd" {
  description = "Monthly AWS cost budget in USD."
  type        = number
  default     = 10
}

variable "budget_email" {
  description = "Email address for 50%, 80%, and 100% budget alerts."
  type        = string
  default     = ""
}
