# EzDeploy serverless beta rollout

This stack targets `ap-south-1` and intentionally has no always-on API or container service. Lambda and API Gateway handle the control plane. ECS starts one Fargate task per build, and the task exits after success, failure, or its hard timeout.

## Approval boundary

The original maintained beta plan contained **39 additions, 0 changes, and 0 deletions**. The maintained production stack is now provisioned; a fresh operator's exact count may differ as providers and configuration evolve. The stack shape is:

- one VPC, internet gateway, two public subnets, one route table, and one outbound-only security group;
- one private encrypted S3 artifact bucket and its CloudFront-only bucket policy;
- one ECR repository, ECS cluster, ARM64 Fargate task definition, and execution role;
- one Lambda function, HTTP API Gateway, and an hourly recovery reconciler; active deployments reconcile through dashboard reads so Neon can scale to zero while EzDeploy is idle;
- one Secrets Manager secret container, one OAC, one cache policy, three short-retention log groups, and one AWS Budget.

Do not plan or apply with a root or bootstrap profile. Create or select a temporary, dedicated provisioning identity first, then set `AWS_PROFILE` to that identity. Always generate a new saved plan from the current configuration; never reuse the historical beta plan files.

## Expected beta cost

There is no EC2 instance, NAT gateway, load balancer, Route 53 zone, or always-on Fargate service.

- AWS-only baseline is normally well under `$1/month`: the Secrets Manager secret is the clearest fixed item; ECR image storage and the small scheduled reconciliation workload add little at beta volume. Neon and Vercel pricing are separate.
- In Mumbai, the verified July 2026 ARM Fargate rates are `$0.02383/vCPU-hour` and `$0.00261/GB-hour`. This task requests 1 vCPU and 2 GB, or about `$0.02905/hour` before public IPv4, logs, and requests. A full 15-minute task is about `$0.0073` of Fargate compute.
- API Gateway, Lambda, S3, CloudFront, CloudWatch, and public IPv4 are usage-based. A pathological build with thousands of files creates many API, Lambda, and S3 requests.
- The Terraform budget defaults to `$10/month`. An AWS Budget is an alert, not a hard spending cutoff. Set a real alert email before apply.

Application guardrails include 3 concurrent builds per signed-in user, 90 active/published beta projects, 15-minute builds, 500 MB output, 10,000 files, and API throttling.

## Rollout sequence

1. Build and verify artifacts:

   ```bash
   npm --prefix api-server test
   npm --prefix api-server run package:lambda
   npm --prefix client run lint
   npm --prefix client run build
   docker build -t ezdeploy-builder:beta build-server
   ```

2. Create a dedicated provisioning identity. It needs permission to manage the resources in this stack: VPC networking, IAM roles and policies, S3, ECR, ECS, Lambda, API Gateway v2, CloudFront, EventBridge, CloudWatch Logs, Secrets Manager, and AWS Budgets. Use account-wide administrator access only if you accept that boundary; never use root credentials.

3. Initialize and inspect Terraform with the dedicated profile:

   ```bash
   AWS_PROFILE=YOUR_DEDICATED_PROFILE terraform -chdir=infra/terraform init
   AWS_PROFILE=YOUR_DEDICATED_PROFILE terraform -chdir=infra/terraform plan \
     -var='budget_email=YOUR_EMAIL' \
     -out=ezdeploy-beta.tfplan
   terraform -chdir=infra/terraform show ezdeploy-beta.tfplan
   ```

4. Apply only the reviewed saved plan:

   ```bash
   AWS_PROFILE=YOUR_DEDICATED_PROFILE terraform -chdir=infra/terraform apply ezdeploy-beta.tfplan
   ```

5. Add the Neon URL and two independent random application secrets to the created Secrets Manager secret. Do not put secret values in Terraform variables or state. The JSON keys are:

   ```json
   {
     "DATABASE_URL": "...",
     "INTERNAL_API_KEY": "...",
     "BUILD_SIGNING_SECRET": "..."
   }
   ```

6. Push the verified ARM64 worker image to the `builder_repository_url` output with tag `beta`. ECR scanning is enabled; review the scan before opening the beta.

7. Apply the Neon migration:

   ```bash
   DATABASE_URL='YOUR_NEON_POOLED_URL' npm --prefix api-server run db:migrate
   ```

   On a fresh database, the migration creates the Better Auth and project tables before adding the readiness indexes and serverless columns. On the maintained database, the existing Drizzle journal prevents already-applied schema work from running again.

8. Configure the Vercel project from `client/.env.example`. Create GitHub and Google OAuth applications for a fresh installation, set `BETTER_AUTH_URL` to the exact Vercel production origin, and register its `/api/auth/callback/github` and `/api/auth/callback/google` callback URLs. Then set these server-only production variables:

   - `BACKEND_URL` = Terraform `api_url`
   - `INTERNAL_API_KEY` = the same value stored in Secrets Manager

   Maintainers upgrading the existing beta should remove obsolete `SOCKET_SIGNING_SECRET` and `NEXT_PUBLIC_BACKEND_URL` while retaining the current Neon, Better Auth, Google, and GitHub OAuth variables. A `*.vercel.app` production URL is sufficient.

9. Connect the repository to Vercel with `client` as the project root, or deploy that directory through the Vercel CLI. A Git-connected project builds reviewed pushes automatically.

10. Verify in order: API readiness, Vercel sign-in, repository listing, one known static deployment, CloudFront URL, retained logs, deletion, CloudFront disable/delete reconciliation, S3 prefix deletion, and zero running ECS tasks.

## Beta quota

The account defaults allow 500 web distributions, but a shared OAC and cache policy each support only 100 distribution associations by default. The application caps active/published projects at 90 to retain cleanup headroom. This is appropriate for the friends beta. Request quota increases or redesign delivery tenancy before a broad public launch.
