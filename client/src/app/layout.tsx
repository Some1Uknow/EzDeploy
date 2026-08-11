import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
  title: { default: "EzDeploy — Static deployments from GitHub", template: "%s · EzDeploy" },
  description:
    "Build and publish public static web projects from GitHub, with live build output and a dedicated preview URL.",
  openGraph: {
    title: "EzDeploy — Static deployments from GitHub",
    description: "Build, follow, and share a static deployment from one workspace.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
