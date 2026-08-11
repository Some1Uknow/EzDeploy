# Security policy

## Supported version

Security fixes are applied to the latest version on the default branch. The project is currently a limited friends beta and does not publish long-term support releases.

## Reporting a vulnerability

Do not put vulnerability details, leaked credentials, or exploitable information in a public issue.

If the repository's **Security** tab offers private vulnerability reporting, use it. Otherwise, open a minimal issue titled `Security contact request` without technical or exploitable details so the maintainer can establish a private channel. Include the following only in that private channel:

- the affected component and route;
- the conditions required to reproduce the issue;
- the potential impact;
- a minimal proof of concept, if safe;
- any remediation you recommend.

Revoke or rotate any exposed credential immediately. A report will be acknowledged as soon as practical, then triaged before public disclosure is discussed.

## Scope notes

The friends beta supports public GitHub repositories and static build output only. Attempts to escape build, storage, authentication, project-ownership, or CloudFront isolation boundaries are in scope. Social engineering, denial-of-service traffic, and attacks against third-party providers are out of scope.
