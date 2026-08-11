import type { Metadata } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <><Header /><main id="main-content" className="mx-auto min-h-[70dvh] max-w-3xl px-5 py-16 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#a83b20]">Effective 10 August 2026</p>
      <h1 className="mt-5 text-5xl font-semibold tracking-[-0.05em]">Terms</h1>
      <div className="mt-10 space-y-8 text-[#62685f]">
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Acceptable use</h2><p className="mt-3">Only deploy code you are authorized to use. Do not use the service to distribute malware, evade access controls, infringe rights, probe infrastructure, mine cryptocurrency, or disrupt other users.</p></section>
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Your code and output</h2><p className="mt-3">You retain rights in your repository and generated site. You grant the service the limited permission needed to clone, build, store, and serve that output.</p></section>
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Service limits</h2><p className="mt-3">Limits shown in the deployment guide are part of these terms. Deployments may be stopped or removed when they exceed those limits or violate acceptable use.</p></section>
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Availability</h2><p className="mt-3">The service is provided without an uptime promise. Keep your source and production deployment elsewhere; EzDeploy should not be your only copy or disaster-recovery plan.</p></section>
      </div>
    </main><Footer /></>
  );
}
