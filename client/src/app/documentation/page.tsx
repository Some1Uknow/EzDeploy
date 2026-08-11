import type { Metadata } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Architecture from "../components/Architecture";
import Documentation from "../components/Documentation";

export const metadata: Metadata = {
  title: "Deployment guide",
  description: "Requirements, limits, and the request path for an EzDeploy static deployment.",
};

export default function DocumentationPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <Architecture />
        <Documentation />
      </main>
      <Footer />
    </>
  );
}
