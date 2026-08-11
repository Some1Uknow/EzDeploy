# EzDeploy

EzDeploy builds public static npm projects from GitHub and publishes each one at an isolated CloudFront URL. The beta uses Vercel for the consumer app, Lambda and API Gateway for the scale-to-zero control plane, one-shot ECS Fargate tasks for builds, private S3 storage, Neon Postgres, and CloudFront for delivery. A paid domain is not required.

## Production architecture

1. The browser authenticates with Better Auth on the Vercel app.
2. Same-origin Next.js routes verify the session and call the API Gateway URL with a server-only internal key and the verified user ID.
3. Lambda records the deployment and starts one Fargate task.
4. The unprivileged worker clones the public repository, installs dependencies, runs `npm run build`, and exits. It has a hard wall-clock timeout and no AWS task role.
5. The worker reports logs through a short-lived project token and uploads each file through an exact, five-minute S3 URL.
6. Lambda creates a CloudFront distribution backed by the project's private S3 prefix. The dashboard exposes its `https://d….cloudfront.net` URL after propagation completes.
7. A scheduled Lambda reconciliation pass finishes CloudFront publishing and safe asynchronous deletion.

Lambda, API Gateway, and the controller scale to zero between requests. A Fargate task exists only while a build is running; it is not an always-on service. Neon and stored S3/CloudFront resources remain persistent.

## Repository layout

- `client/` — Next.js 16 app, OAuth/session handling, authenticated backend gateway
- `api-server/` — Lambda-compatible HTTP app, deployment state, AWS adapters, migrations
- `build-server/` — unprivileged one-shot build container
- `infra/terraform/` — private S3, CloudFront controls, API Gateway, Lambda, ECR, ECS, networking, IAM, logs, and budget
- `s3-reverse-proxy/` — retained only for a future custom-domain mode; the serverless beta does not deploy it

## Supported projects and limits

Repositories must be public GitHub HTTPS repositories with a `package.json` build script. The build must write static files to `dist`, `build`, `out`, or `public`.

- 15-minute build timeout
- 500 MB total output
- 25 MB maximum per file
- 10,000 output files
- 3 concurrent builds and 200 stored deployment records per account
- 90 active or published projects across the friends beta
- static applications only; no SSR, private repositories, or project secrets

The beta gives each project a CloudFront distribution for a clean, origin-isolated URL. AWS account distribution quotas make this suitable for the friends beta, not an unlimited public launch. Raise the quota or redesign the delivery tenancy before broad onboarding.

## Local verification

```bash
npm --prefix client ci
npm --prefix api-server ci
npm --prefix build-server ci

npm --prefix api-server test
npm --prefix api-server run package:lambda
npm --prefix client run lint
npm --prefix client run build

terraform -chdir=infra/terraform init -backend=false
terraform -chdir=infra/terraform validate
docker build -t ezdeploy-builder:beta-check build-server
```

Copy `client/.env.example` and `api-server/.env.example` for local development. `INTERNAL_API_KEY` must match between the client and API. `BUILD_SIGNING_SECRET` must be independent. The browser never receives either secret or AWS credentials.

## Production rollout

Follow [infra/terraform/README.md](infra/terraform/README.md). The rollout is deliberately gated:

1. authenticate the AWS CLI with temporary browser credentials and a dedicated provisioning role;
2. inspect and approve the Terraform plan and monthly budget;
3. apply the database migration;
4. place runtime secrets in Secrets Manager;
5. push the verified builder image to ECR;
6. set `BACKEND_URL` and `INTERNAL_API_KEY` in Vercel and deploy through the connected GitHub repository;
7. run an end-to-end deployment and deletion test.

The existing `*.vercel.app` frontend URL is sufficient for this beta. OAuth callback URLs and `BETTER_AUTH_URL` must use the exact production Vercel hostname.

## Public and internal routes

- `GET /health`
- `GET /ready`
- Better Auth under the Next.js `/api/auth/*` path
- authenticated browser operations under the Next.js `/api/projects*` gateway

The Lambda `/projects*` routes require the internal gateway credential. `/internal/builds/:id/*` accepts only an expiring token scoped to that project. There is no public debug route, mutable status endpoint, websocket secret, or browser-visible backend credential.
