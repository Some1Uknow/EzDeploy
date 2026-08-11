import type { Metadata } from "next";
import { GeistMono, GeistSans } from "geist/font";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
  title: { default: "EzDeploy — Deploy your website with 1 click", template: "%s · EzDeploy" },
  description:
    "Connect a public GitHub repository. EzDeploy builds it, publishes it, and gives you a URL.",
  icons: {
    icon: [{ url: "/ezdeploy-mark.svg", type: "image/svg+xml" }],
    shortcut: "/ezdeploy-mark.svg",
  },
  openGraph: {
    title: "EzDeploy — Deploy your website with 1 click",
    description: "Build, follow, and share a public static deployment from one workspace.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased`} data-design-seed="f47541d7">
        <template
          id="ezdeploy-direction-contract"
          dangerouslySetInnerHTML={{
            __html: `<!--
THESIS: One click should feel accountable; refuse generic centered SaaS sections that hide the deployment path.
OWN-WORLD: White canvas, black ink, cool neutral grays, 1px hairlines, tight Geist typography, compact square controls, and an original stacked-layer EzDeploy mark.
STORY: A developer understands static-project support, sees repository-to-CloudFront state, signs in, deploys, then operates projects in a focused workspace.
FIRST VIEWPORT: A 7/5 editorial split places the exact promise and primary action left, with a labeled vertical deployment rail right.
FORM: User-pinned Vercel-inspired precision system; approved composition B with editorial-rail staging; seed f47541d7.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md
-->`,
          }}
        />
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
