resource "aws_secretsmanager_secret" "runtime" {
  name                    = "ezdeploy/${var.environment}/runtime"
  description             = "Neon and application secrets consumed by the EzDeploy Lambda"
  recovery_window_in_days = 7
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/ezdeploy-${var.environment}-api"
  retention_in_days = 14
}

resource "aws_cloudwatch_log_group" "api_gateway" {
  name              = "/aws/apigateway/ezdeploy-${var.environment}"
  retention_in_days = 14
}

resource "aws_iam_role" "api" {
  name = "ezdeploy-${var.environment}-api"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "api_logs" {
  role       = aws_iam_role.api.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "api" {
  statement {
    sid       = "ReadRuntimeSecret"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [aws_secretsmanager_secret.runtime.arn]
  }

  statement {
    sid       = "RunBuilderTask"
    actions   = ["ecs:RunTask"]
    resources = [aws_ecs_task_definition.builder.arn]
  }

  statement {
    sid       = "PassBuilderExecutionRole"
    actions   = ["iam:PassRole"]
    resources = [aws_iam_role.builder_execution.arn]
    condition {
      test     = "StringEquals"
      variable = "iam:PassedToService"
      values   = ["ecs-tasks.amazonaws.com"]
    }
  }

  statement {
    sid       = "ListProjectArtifacts"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.artifacts.arn]
    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["__outputs/*"]
    }
  }

  statement {
    sid       = "ManageProjectArtifacts"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.artifacts.arn}/__outputs/*"]
  }

  statement {
    sid = "CreateAndInspectDistributions"
    actions = [
      "cloudfront:CreateDistribution",
      "cloudfront:ListDistributions",
      "cloudfront:TagResource",
    ]
    resources = ["*"]
  }

  statement {
    sid = "ManageEzDeployDistributions"
    actions = [
      "cloudfront:DeleteDistribution",
      "cloudfront:GetDistribution",
      "cloudfront:GetDistributionConfig",
      "cloudfront:UpdateDistribution",
    ]
    resources = [
      "arn:aws:cloudfront::${data.aws_caller_identity.current.account_id}:distribution/*",
    ]
  }
}

resource "aws_iam_role_policy" "api" {
  name   = "ezdeploy-${var.environment}-api"
  role   = aws_iam_role.api.id
  policy = data.aws_iam_policy_document.api.json
}

resource "aws_lambda_function" "api" {
  function_name = "ezdeploy-${var.environment}-api"
  description   = "Scale-to-zero API and deployment reconciler for EzDeploy"
  role          = aws_iam_role.api.arn
  runtime       = "nodejs22.x"
  architectures = ["arm64"]
  handler       = "lambda.handler"
  filename      = "${path.module}/../../api-server/.build/ezdeploy-api.zip"
  source_code_hash = filebase64sha256(
    "${path.module}/../../api-server/.build/ezdeploy-api.zip"
  )
  memory_size = 512
  timeout     = 30

  environment {
    variables = {
      NODE_ENV                            = "production"
      RUNTIME_SECRET_ARN                  = aws_secretsmanager_secret.runtime.arn
      ECS_CLUSTER                         = aws_ecs_cluster.builders.arn
      ECS_TASK                            = aws_ecs_task_definition.builder.arn
      ECS_CONTAINER_NAME                  = "builder-image"
      AWS_SUBNETS                         = join(",", aws_subnet.public[*].id)
      AWS_SECURITY_GROUPS                 = aws_security_group.builder.id
      S3_BUCKET                           = aws_s3_bucket.artifacts.id
      S3_REGION                           = var.aws_region
      CLOUDFRONT_ORIGIN_ACCESS_CONTROL_ID = aws_cloudfront_origin_access_control.artifacts.id
      CLOUDFRONT_CACHE_POLICY_ID          = aws_cloudfront_cache_policy.static.id
    }
  }

  depends_on = [
    aws_cloudwatch_log_group.api,
    aws_iam_role_policy.api,
    aws_iam_role_policy_attachment.api_logs,
  ]
}

resource "aws_apigatewayv2_api" "api" {
  name          = "ezdeploy-${var.environment}"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "api" {
  api_id                 = aws_apigatewayv2_api.api.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  integration_method     = "POST"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000
}

resource "aws_apigatewayv2_route" "default" {
  api_id    = aws_apigatewayv2_api.api.id
  route_key = "$default"
  target    = "integrations/${aws_apigatewayv2_integration.api.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.api.id
  name        = "$default"
  auto_deploy = true

  default_route_settings {
    throttling_burst_limit = 100
    throttling_rate_limit  = 50
  }

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_gateway.arn
    format = jsonencode({
      requestId        = "$context.requestId"
      routeKey         = "$context.routeKey"
      status           = "$context.status"
      responseLength   = "$context.responseLength"
      integrationError = "$context.integrationErrorMessage"
    })
  }
}

resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api.execution_arn}/*/*"
}

resource "aws_cloudwatch_event_rule" "reconciler" {
  name                = "ezdeploy-${var.environment}-reconciler"
  description         = "Hourly recovery for CloudFront publishing and deletion workflows"
  schedule_expression = "rate(1 hour)"
}

resource "aws_cloudwatch_event_target" "reconciler" {
  rule      = aws_cloudwatch_event_rule.reconciler.name
  target_id = "EzDeployLambda"
  arn       = aws_lambda_function.api.arn
  input     = jsonencode({ source = "ezdeploy.reconciler" })
}

resource "aws_lambda_permission" "reconciler" {
  statement_id  = "AllowEventBridgeReconciler"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.reconciler.arn
}
