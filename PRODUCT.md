# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

EzDeploy is for developers and small teams who have a public GitHub repository containing a static web project and want to publish it without learning or operating cloud infrastructure. The current operating audience is a small friends beta rather than unrestricted public onboarding.

## Product Purpose

EzDeploy turns a compatible public GitHub repository into a shareable CloudFront deployment. A successful experience lets a user choose a repository, understand whether it can be deployed, start one build, follow its real progress, and open the published site without configuring AWS directly.

## Positioning

EzDeploy is a deliberately narrow, self-hostable one-click deployment path for static npm projects. Its distinguishing mechanism is an isolated, one-shot Fargate build that exits after the build, paired with visible deployment phases and a dedicated CloudFront URL.

## Operating Context

Users sign in with GitHub, select or paste a public repository, review compatibility, start a deployment, watch queue/build/upload/edge-publish progress, and open or delete the resulting site from the dashboard. The product frontend runs on Vercel; build and publishing infrastructure runs on AWS; identity and project state are stored through Better Auth and Neon.

## Capabilities and Constraints

- Supports public GitHub repositories with a root `package.json`, an `npm run build` script, and static output in `dist`, `build`, `out`, or `public`.
- Supports common static outputs including Vite, Create React App, Gatsby, Astro, Parcel, static SvelteKit, and Next.js configured with `output: "export"`.
- Does not support private repositories, monorepo app selection, server-side rendering, runtime project secrets, or long-running application servers in the current beta.
- Shows real repository compatibility, build logs, deployment state, and CloudFront publication status. It must not imply that a project is live before AWS reports it deployed.
- Fargate tasks are one-shot and exit after success, failure, or timeout. Persistent state and artifacts remain in Neon, S3, ECR, and CloudFront until removed.
- The default `.vercel.app` frontend hostname is an accepted production hostname; a paid custom domain is not required for the beta.

## Brand Commitments

The product name is EzDeploy. Product copy is simple, direct, and technically honest. The primary landing-page promise is “Deploy your website with 1 click.” The visual direction is explicitly Vercel-inspired—white, minimal, precise, and developer-focused—while the EzDeploy mark and page composition must remain original.

## Evidence on Hand

The repository contains the working dashboard, GitHub repository discovery and compatibility checks, real deployment lifecycle UI, friends-beta limits, production architecture documentation, and automated tests. The live beta is at `https://ezdeploy-prod.vercel.app`. There are no approved customer logos, testimonials, adoption metrics, benchmarks, or pricing claims; future surfaces must not fabricate them.

## Product Principles

- Make the next action obvious and keep the main path short.
- Explain real system state instead of hiding infrastructure work behind generic loading screens.
- Block unsupported projects with a specific reason and a useful next step.
- Prefer narrow, reliable static deployment behavior over pretending to support every framework.
- Keep operational, security, and cost claims factual and verifiable.

## Accessibility & Inclusion

The web interface should remain keyboard navigable, preserve visible focus states, provide meaningful labels, meet WCAG AA contrast, and respect reduced-motion preferences.
