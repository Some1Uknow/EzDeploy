# EzDeploy web client

The client is a Next.js 16 application. It owns the consumer UI, Better Auth session, GitHub repository discovery, and same-origin project gateway. Active deployments are polled through authenticated routes so the AWS control plane can scale to zero.

See the repository [README](../README.md) and copy `.env.example` before running:

```bash
npm ci
npm run dev
```

Verification:

```bash
npm run lint
npm run build
npm audit --omit=dev
```
