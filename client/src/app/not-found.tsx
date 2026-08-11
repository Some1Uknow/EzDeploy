import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="grid min-h-dvh place-items-center px-5">
      <div className="max-w-lg text-center">
        <p className="eyebrow">404 · Page not found</p>
        <h1 className="mt-5 text-5xl font-semibold tracking-[-0.05em]">This route has no deployment.</h1>
        <p className="mt-5 text-[#666]">The address may be outdated, or the page may have moved.</p>
        <Link href="/" className="button-primary mt-8">Back to EzDeploy</Link>
      </div>
    </main>
  );
}
