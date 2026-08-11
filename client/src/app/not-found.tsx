import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="grid min-h-dvh place-items-center px-5">
      <div className="max-w-lg text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#a83b20]">404 · Page not found</p>
        <h1 className="mt-5 text-5xl font-semibold tracking-[-0.05em]">This route has no deployment.</h1>
        <p className="mt-5 text-[#62685f]">The address may be outdated, or the page may have moved.</p>
        <Link href="/" className="mt-8 inline-block rounded-[0.4rem] bg-[#1d211c] px-5 py-3 font-medium text-white hover:bg-[#343a32]">Back to EzDeploy</Link>
      </div>
    </main>
  );
}
