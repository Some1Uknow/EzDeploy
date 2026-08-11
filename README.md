<div align="center">

# EzDeploy

**Deploy public static web projects from GitHub to an isolated CloudFront URL.**

[Live beta](https://ezdeploy-prod.vercel.app) · [Deployment guide](infra/terraform/README.md) · [Report an issue](https://github.com/Some1Uknow/EzDeploy/issues)

[![License: MIT](https://img.shields.io/badge/license-MIT-1d211c.svg)](LICENSE)
[![Frontend: Vercel](https://img.shields.io/badge/frontend-Vercel-000000.svg)](https://ezdeploy-prod.vercel.app)
[![Infrastructure: Terraform](https://img.shields.io/badge/infrastructure-Terraform-7b42bc.svg)](infra/terraform)

</div>

EzDeploy is a small, self-hostable deployment platform for static npm projects. It provides GitHub repository discovery, compatibility checks, isolated one-shot builds, live deployment progress, retained build logs, and a dedicated CloudFront distribution for every published project.

The current release is a **friends beta**, not a general-purpose Vercel replacement. It deliberately supports public repositories and static output only, with conservative build and account limits.

## What it does

- Discovers public GitHub repositories and explains whether each one is deployable.
- Supports static output produced in `dist`, `build`, `out`, or `public`.
- Runs each build in a fresh, unprivileged ECS Fargate task that exits afterward.
- Streams real build events through queue, build, upload, and edge-publish phases.
- Uploads artifacts through short-lived, file-scoped S3 URLs.
- Publishes every project behind a private S3 origin and an isolated CloudFront hostname.
- Scales the API and build control plane to zero when no work is running.
- Manages the AWS stack with reviewable Terraform and a monthly budget alert.

## Try it

1. Open [ezdeploy-prod.vercel.app](https://ezdeploy-prod.vercel.app) and sign in with GitHub.
2. Choose a repository marked **Ready**, or paste a public GitHub HTTPS URL.
3. Start the deployment and follow the live queue → build → upload → edge-publish timeline.
4. Open the generated `https://d….cloudfront.net` URL after CloudFront propagation completes.

A first CloudFront distribution commonly remains in **Edge publish** for several minutes; EzDeploy does not mark the site live until AWS reports the distribution as deployed. A paid domain is not required. The default Vercel hostname is sufficient for the frontend, OAuth callbacks, and a private beta.

## Supported projects

Every repository must have a root `package.json`, an `npm run build` script, and an `index.html` in one of the supported output directories.

| Project type | Expected output | Status |
| --- | --- | --- |
| Vite | `dist` | Ready |
| Create React App | `build` | Ready |
| Gatsby | `public` | Ready |
| Astro static output | `dist` | Ready |
| Parcel | `dist` | Ready |
| SvelteKit with `adapter-static` | `build` | Ready |
| Next.js with `output: "export"` | `out` | Ready |
| Standard Next.js, Nuxt, or server-rendered SvelteKit | — | Blocked until configured for static output |
| Monorepos | — | Blocked; root app selection is not supported yet |
| Unrecognized custom npm builds | `dist`, `build`, `out`, or `public` | Blocked until EzDeploy can verify the output contract |

Server-side rendering, private repositories, runtime project secrets, and long-running application servers are not supported by this beta.

## Architecture

![High-level EzDeploy architecture showing Vercel, GitHub, Neon, API Gateway, Lambda, Fargate, S3, CloudFront, and EventBridge](.github/assets/ezdeploy-architecture.svg)

The diagram is maintained as an editable [Excalidraw source](.github/assets/ezdeploy-architecture.excalidraw).

### Deployment flow

1. **Authenticate:** Better Auth handles the user session on Vercel. GitHub OAuth is used only for identity and public repository discovery.
2. **Authorize:** Same-origin Next.js routes verify the session, then call API Gateway with a server-only internal key and the verified user ID.
3. **Schedule:** Lambda records a queued project state in Neon and starts one ECS Fargate task through `RunTask`. “Queue” is a visible lifecycle state, not a separate SQS service.
4. **Build:** The task clones the public repository, runs `npm ci` when `package-lock.json` exists or `npm install` otherwise, executes `npm run build`, and exits on success, failure, or timeout. Other package-manager lockfiles are not supported yet.
5. **Report:** The worker sends logs through a short-lived token scoped to that project. It has no AWS task role.
6. **Upload:** Lambda issues exact, five-minute presigned S3 URLs. The worker uploads only the validated static files.
7. **Publish:** Lambda creates a CloudFront distribution whose origin is the project's prefix in a private S3 bucket.
8. **Reconcile:** EventBridge invokes Lambda every two minutes to finish CloudFront publication and asynchronous deletion.

The frontend, API Gateway, and Lambda have no always-on compute. Fargate exists only while a build runs. Neon data, S3 artifacts, ECR images, and CloudFront distributions remain persistent until removed. Project deletion removes the S3 prefix first, then disables and deletes CloudFront asynchronously through the reconciler.

## Security model

- Browser requests never receive AWS credentials, `INTERNAL_API_KEY`, or `BUILD_SIGNING_SECRET`.
- Browser project operations pass through authenticated same-origin Next.js routes.
- API Gateway deployment routes require the internal server-to-server credential.
- Build callbacks use expiring tokens scoped to one project and one capability.
- The build task has no AWS task role and cannot call AWS APIs directly.
- Repository URLs accept canonical public `https://github.com/owner/repository` locations only.
- File paths, content types, per-file size, total output, and file count are validated before upload.
- S3 blocks public access; CloudFront reads only project artifact prefixes through Origin Access Control.
- API throttling, short CloudWatch retention, ECR scanning, and an AWS Budget constrain beta risk.

The dashboard retains the newest 2,000 build events per project until that project is deleted. Infrastructure request logs are retained in CloudWatch for 14 days.

See [SECURITY.md](SECURITY.md) if you need to report a vulnerability. Do not open a public issue containing credentials or an exploitable security report.

## Repository structure

| Path | Responsibility |
| --- | --- |
| [`client/`](client) | Next.js 16 UI, Better Auth, GitHub discovery, compatibility checks, and authenticated backend gateway |
| [`api-server/`](api-server) | Lambda-compatible Express API, deployment state machine, Neon access, and AWS service adapters |
| [`build-server/`](build-server) | Minimal one-shot build worker and artifact uploader |
| [`infra/terraform/`](infra/terraform) | VPC, IAM, Lambda, API Gateway, ECS, ECR, S3, CloudFront controls, logs, secrets, and budget |
| [`s3-reverse-proxy/`](s3-reverse-proxy) | Reserved for a future custom-domain mode; not deployed by the serverless beta |

## Local development

### Prerequisites

- Node.js 22 or newer
- npm
- PostgreSQL or a Neon pooled connection string
- Docker for verifying the build worker
- Terraform 1.10+ and AWS CLI v2 for infrastructure work

### Install

```bash
git clone https://github.com/Some1Uknow/EzDeploy.git
cd EzDeploy

npm --prefix client ci
npm --prefix api-server ci
npm --prefix build-server ci
```

Copy the checked examples and replace every example value:

```bash
cp client/.env.example client/.env.local
cp api-server/.env.example api-server/.env
```

`INTERNAL_API_KEY` must match in both files. `BETTER_AUTH_SECRET`, `INTERNAL_API_KEY`, and `BUILD_SIGNING_SECRET` must be independent, randomly generated values. Never commit either environment file.

Create GitHub and Google OAuth applications for local development. Register `http://localhost:3000/api/auth/callback/github` and `http://localhost:3000/api/auth/callback/google` respectively. In production, replace the origin with the exact `BETTER_AUTH_URL`; preview and production hostnames are not interchangeable. See the [Better Auth provider options](https://better-auth.com/docs/reference/options) for the callback URL contract.

Apply the database migrations, then run the API and web app in separate terminals:

```bash
npm --prefix api-server run db:migrate
npm --prefix api-server run dev
npm --prefix client run dev
```

The web app runs on `http://localhost:3000`; the example API configuration uses `http://localhost:9000`. A complete local deployment still requires valid AWS service configuration because the production workflow launches Fargate and publishes through CloudFront.

## Configuration

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Client, API | Better Auth, users, projects, logs, and deployment state |
| `BETTER_AUTH_URL` | Client | Exact public origin used by Better Auth |
| `BETTER_AUTH_SECRET` | Client | Session signing secret |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Client | Google sign-in; required by the current auth configuration |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Client | GitHub sign-in and repository discovery |
| `BACKEND_URL` | Client | Server-only API Gateway base URL |
| `INTERNAL_API_KEY` | Client, API | Authenticates the Next.js gateway to Lambda |
| `BUILD_SIGNING_SECRET` | API | Signs short-lived worker callback tokens |

AWS resource identifiers are supplied to Lambda by Terraform. Production database and application secrets belong in AWS Secrets Manager or Vercel environment variables—not in Terraform variables or state.

## Verification

Run the same bounded checks used before a release:

```bash
npm --prefix client run lint
npm --prefix client test
npm --prefix client run build

npm --prefix api-server test
npm --prefix api-server run package:lambda

npm --prefix build-server test
docker build -t ezdeploy-builder:beta-check build-server

terraform -chdir=infra/terraform init -backend=false
terraform -chdir=infra/terraform validate
```

## Deploying your own instance

The infrastructure targets AWS `ap-south-1` by default. Follow the reviewed sequence in the [Terraform rollout guide](infra/terraform/README.md):

1. verify the application, Lambda archive, and ARM64 builder image;
2. authenticate with a dedicated temporary provisioning identity;
3. inspect and approve the Terraform plan and budget;
4. add runtime values to Secrets Manager and apply the Neon migrations;
5. push the builder image to ECR;
6. configure the server-only Vercel variables;
7. perform deployment, publication, and deletion smoke tests.

The default stack has no EC2 instance, NAT gateway, load balancer, Route 53 zone, or always-on Fargate service. The Terraform budget defaults to `$10/month`; it sends alerts and is not a hard spending cap. Actual cost depends on builds, public IPv4 time, requests, storage, logs, and CloudFront traffic.

## Beta limits

- Public GitHub repositories only
- Static applications only
- 15-minute build timeout
- 500 MB total build output
- 25 MB maximum per file
- 10,000 output files
- 3 concurrent deployments and 200 stored project records per signed-in user
- 90 active or published projects across the beta

Each project currently receives a CloudFront distribution. AWS distribution and shared-resource association quotas make this appropriate for a friends beta, not unlimited public onboarding. Raise the relevant quotas or redesign delivery tenancy before opening it broadly.

## Contributing

Issues and focused pull requests are welcome.

1. Fork the repository and create a branch from the repository's default branch.
2. Keep changes scoped to one concern.
3. Add or update tests for behavior changes.
4. Run the verification commands relevant to the files you changed.
5. Explain operational, security, infrastructure, or cost impact in the pull request.

Please avoid committing generated build directories, Terraform state, plan files, environment files, credentials, or deployment artifacts.

## License

EzDeploy is available under the [MIT License](LICENSE).
