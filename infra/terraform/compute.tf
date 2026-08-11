resource "aws_ecr_repository" "builder" {
  name                 = "ezdeploy-builder"
  image_tag_mutability = "MUTABLE"

  encryption_configuration {
    encryption_type = "AES256"
  }

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_lifecycle_policy" "builder" {
  repository = aws_ecr_repository.builder.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep the five newest builder images"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 5
      }
      action = { type = "expire" }
    }]
  })
}

resource "aws_ecs_cluster" "builders" {
  name = "ezdeploy-${var.environment}-builders"
}

resource "aws_cloudwatch_log_group" "builder" {
  name              = "/aws/ecs/ezdeploy-${var.environment}-builder"
  retention_in_days = 7
}

resource "aws_iam_role" "builder_execution" {
  name = "ezdeploy-${var.environment}-builder-execution"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "builder_execution" {
  role       = aws_iam_role.builder_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_ecs_task_definition" "builder" {
  family                   = "ezdeploy-${var.environment}-builder"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 1024
  memory                   = 2048
  execution_role_arn       = aws_iam_role.builder_execution.arn

  runtime_platform {
    cpu_architecture        = "ARM64"
    operating_system_family = "LINUX"
  }

  container_definitions = jsonencode([{
    name                   = "builder-image"
    image                  = "${aws_ecr_repository.builder.repository_url}:${var.builder_image_tag}"
    essential              = true
    readonlyRootFilesystem = false
    linuxParameters = {
      initProcessEnabled = true
    }
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.builder.name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "build"
      }
    }
  }])
}
