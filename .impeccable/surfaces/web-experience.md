# EzDeploy web experience

## Scope and visitor mode

Public landing, documentation, authentication, legal pages, and the signed-in deployment workspace. The landing page persuades a developer to try one deployment; the dashboard helps a returning user operate deployments without marketing navigation.

## Audience, job, and action

Developers with a public GitHub-hosted static project. Their primary action is to start a deployment; their post-login task is to understand compatibility, follow real build state, open a published URL, or remove a project.

## Approved direction

Composition B, “Editorial status rail,” is the approved foundation. Carry forward its asymmetric hero, restrained black-and-white system, visible vertical deployment lifecycle, precise hairlines, generous spacing, and factual copy. Add the product-canvas concept’s repository → build → CloudFront explanation and compact FAQ. Reference: `.impeccable/mocks/landing-editorial-rail.png`.

## Memorable moment

The landing hero immediately pairs “Deploy your website with 1 click.” with an animated, plain-language sequence: choose a project → we deploy it → share your URL. Infrastructure detail remains available in documentation and the signed-in workspace when it helps diagnose real state.

## Implementation inventory

| Ingredient | Medium | Commitment |
| --- | --- | --- |
| EzDeploy stacked-layer mark | Semantic inline SVG and public SVG files | Original monochrome mark; never a Vercel triangle |
| Marketing navigation | Semantic header/nav | 64px, logo left, three quiet links, sign-in plus one black CTA |
| Hero | HTML/CSS | Asymmetric 7/5 grid, short exact headline, restrained actions |
| Deployment rail | HTML/CSS + Phosphor icons | Three connected user outcomes animated in order, with no placeholder repository, fabricated URL, or timing |
| Capability band | HTML/CSS | Four factual product constraints separated by hairlines |
| Workflow | HTML/CSS | Three full-width numbered rows with compact UI fragments |
| Feature proof | HTML/CSS + Phosphor icons | Gapless grid, factual capabilities only |
| FAQ | Native `details` elements | Short answers covering compatibility, expected wait, failure recovery, URL, and beta access |
| Signed-in shell | React + Phosphor icons | Brand, workspace title, docs/help, account/sign-out only; no marketing nav |
| Dashboard states | Existing real data hooks | Neutral cards, explicit status, visible logs, clear destructive confirmation |

## Constraints

No customer logos, testimonials, pricing, vanity metrics, fake charts, fake deployment URLs, or unsupported framework claims. Preserve keyboard navigation, reduced motion, WCAG AA contrast, all current auth and deployment behavior, and responsive operation.
