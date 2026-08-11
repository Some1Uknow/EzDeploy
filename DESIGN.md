---
name: EzDeploy
description: A precise, visible deployment pipeline for public static projects.
colors:
  ink: "#0a0a0a"
  solid-black: "#000000"
  paper: "#ffffff"
  raised-paper: "#fafafa"
  muted-text: "#666666"
  quiet-text: "#737373"
  hairline: "#e5e5e5"
  hairline-strong: "#d4d4d4"
  success: "#15803d"
  danger: "#b91c1c"
typography:
  display:
    fontFamily: "Geist Sans, Arial, Helvetica, sans-serif"
    fontSize: "clamp(3rem, 5.5vw, 4.75rem)"
    fontWeight: 600
    lineHeight: 0.96
    letterSpacing: "-0.065em"
  headline:
    fontFamily: "Geist Sans, Arial, Helvetica, sans-serif"
    fontSize: "clamp(2.25rem, 4vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Geist Sans, Arial, Helvetica, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.08em"
rounded:
  control: "7px"
  surface: "8px"
  feature: "12px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "32px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.solid-black}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
---

# Design System: EzDeploy

## Overview

**Creative North Star: "The Visible Pipeline"**

EzDeploy looks like the product behaves: direct, inspectable, and narrowly engineered. The system uses a white technical canvas, black actions, exact hairlines, and restrained green state signals so the deployment path—not decoration—owns attention. It borrows the precision expected of modern developer platforms while retaining an original stacked-layer mark and its own repository-to-edge vocabulary.

Public surfaces are spacious enough to explain the product in seconds. Operational surfaces are denser and task-focused. Both use the same typography, borders, controls, state language, and Phosphor icon weight, so signing in feels like entering the product rather than entering another brand.

**Key Characteristics:**

- Monochrome by default, with semantic color reserved for system state.
- One obvious primary action per viewport tier.
- Hairline-separated structure in place of decorative containers.
- Deployment phases and real output shown instead of generic loading states.
- Original geometric branding; never reuse a competitor's signature silhouette.

## Colors

The palette is deliberately cold-neutral: white carries content, black establishes action and hierarchy, and gray steps express structure without competing with state.

### Primary

- **Deployment Black:** The solid action and terminal color. It is reserved for primary buttons, log surfaces, and the strongest type.

### Neutral

- **Paper:** The default page and card surface.
- **Raised Paper:** Quiet separation for secondary surfaces, skeletons, and grouped content.
- **Muted Text:** Supporting copy that remains readable at normal body sizes.
- **Quiet Text:** Metadata, hints, elapsed-state copy, and eyebrow labels.
- **Hairline / Strong Hairline:** Default and emphasized structural boundaries.

### Semantic

- **Confirmed Green:** Completed stages, ready repositories, and live polling.
- **Failure Red:** Errors and destructive confirmation only.

**The Semantic Rarity Rule.** Green, red, and blue describe real state. They never decorate marketing copy or create false emphasis.

## Typography

**Display Font:** Geist Sans with Arial and Helvetica fallbacks

**Body Font:** Geist Sans with Arial and Helvetica fallbacks

**Label/Mono Font:** Geist Mono with system monospace fallbacks

**Character:** Geist keeps the interface compact, technical, and legible. Tight display tracking creates confidence; body and metadata remain neutral and unforced.

### Hierarchy

- **Display:** Semibold, tightly tracked, and limited to short product promises. The landing H1 remains two lines beside the lifecycle rail at desktop widths.
- **Headline:** Semibold with slightly looser scale for section titles and page headings.
- **Title:** Medium to semibold at 14–24px for cards, deployments, and form sections.
- **Body:** Regular at 14–18px with 1.5–1.75 line-height; explanatory paragraphs stay concise.
- **Label:** Geist Mono at 11px with uppercase and 0.08em tracking for eyebrows and system categories.

**The Short Promise Rule.** Display type states one claim. Detail moves into supporting copy or product proof instead of extending the headline.

## Layout

The global shell is capped at 1200px with 20px minimum horizontal gutters. Marketing uses a 7/5 editorial split for the first viewport, then hairline-divided full-width rows and a two-column feature grid. Major desktop sections use an 80–96px vertical rhythm; mobile reduces the rhythm and stacks every grid into a single minmax(0, 1fr) track.

The authenticated workspace keeps the same shell but removes marketing navigation. Project cards use compact horizontal summaries on desktop and wrap into action groups on mobile. All grid children that contain repositories, logs, or controls must be allowed to shrink with `min-width: 0`; long identifiers truncate or wrap without increasing the viewport width.

**The Shared Grid Rule.** Headings, proof panels, rules, cards, and footers align to the same shell edges. Intentional asymmetry happens inside that grid, not outside it.

## Elevation & Depth

The system is flat by default. Borders, black/white contrast, and quiet tonal changes establish hierarchy. A single soft ambient shadow is allowed beneath the hero workflow and sign-in explainer because those are lifted product demonstrations; operational cards remain border-defined.

**The Flat-by-Default Rule.** A shadow must communicate a lifted focal surface. It is never a generic card preset.

## Shapes

Controls use compact 7px corners; routine cards and fields use 8px corners; rare focal demonstrations may use 12px. Status indicators may be circular, but large pill containers are avoided. The EzDeploy mark is built from hard-edged horizontal layers and a forward/upward launch notch, grounding the otherwise quiet surface in one recognizable geometric silhouette.

## Components

### Buttons

- **Primary:** Black fill, white text, 7px corners, 40px minimum height, modest 1px/2px ambient shadow.
- **Secondary:** White fill, strong gray border, black text, and the same dimensions as primary.
- **Hover / Focus:** Primary lightens to near-black; secondary shifts to raised paper. Focus uses a 2px black outline with 2px offset.
- **Disabled:** Keeps its geometry and drops opacity; it never resembles an enabled secondary action.

### Status chips

Compact mono labels use a 1px semantic border, pale semantic surface, a 6px state dot, and uppercase tracking. Animated dots are reserved for active building or publishing states.

### Cards / Containers

Routine surfaces use white backgrounds, 8px corners, hairline borders, and 20–32px internal padding. Active deployments strengthen the border instead of adding a heavy shadow. Terminal/log panels invert to black with soft white type and green only for confirmed success.

### Inputs / Fields

Fields use white backgrounds, strong hairline borders, 7px corners, and 12px vertical padding. Focus changes the border to black and relies on the global focus outline. Labels stay visible; inputs do not depend on placeholder copy.

### Navigation

Marketing navigation presents quiet text links and one black conversion action. Mobile condenses it into a labeled menu. The signed-in shell is separate: brand, workspace context, documentation, source, account identity, and sign-out only. It never repeats Product, How it works, or Deploy marketing navigation.

### Deployment lifecycle

Queue, Build, Upload, Edge publish, and Live are a shared vocabulary across landing proof and operational progress. Connected rails, segmented progress, current-state motion, reassurance copy, elapsed time, and retained logs make infrastructure latency understandable.

## Do's and Don'ts

### Do:

- **Do** align every major surface to the shared 1200px shell and 20px mobile gutter.
- **Do** label examples explicitly and use real product terminology.
- **Do** use Phosphor icons at regular weight for navigation and bold/fill only when state requires it.
- **Do** keep post-login navigation operational and compact.
- **Do** respect reduced motion while preserving state through text and shape.

### Don't:

- **Don't** invent customer logos, testimonials, metrics, timings, deployment URLs, charts, or pricing.
- **Don't** use gradients, glassmorphism, decorative blobs, or colored marketing accents.
- **Don't** hide long-running publication behind an indeterminate generic loader.
- **Don't** let a long repository ID, URL, or form track create horizontal overflow.
- **Don't** copy Vercel's triangle or exact page composition; preserve EzDeploy's stacked-layer identity.
