import type { Metadata } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <><Header /><main id="main-content" className="mx-auto min-h-[70dvh] max-w-3xl px-5 py-16 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#a83b20]">Effective 10 August 2026</p>
      <h1 className="mt-5 text-5xl font-semibold tracking-[-0.05em]">Privacy</h1>
      <div className="mt-10 space-y-8 text-[#62685f]">
        <section><h2 className="text-xl font-semibold text-[#1d211c]">What the service stores</h2><p className="mt-3">EzDeploy stores your OAuth profile identifier, name, email address, session records, connected-provider token, repository URLs, deployment status, and build logs. It does not ask for payment details or add analytics cookies.</p></section>
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Why it is used</h2><p className="mt-3">Account data identifies your projects. Provider access lists compatible public repositories. Deployment data runs the build, shows its progress, and serves its output.</p></section>
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Processors and retention</h2><p className="mt-3">The service relies on the configured OAuth providers, PostgreSQL host, AWS ECS, and AWS S3. Projects and logs remain until you delete the project. Session and provider records remain while the account exists or until the operator removes them.</p></section>
        <section><h2 className="text-xl font-semibold text-[#1d211c]">Your choices</h2><p className="mt-3">You can delete individual projects from the dashboard and revoke EzDeploy in your GitHub or Google account settings. For account-level access or deletion, use the support channel published by the operator of the EzDeploy instance you use.</p></section>
      </div>
    </main><Footer /></>
  );
}
