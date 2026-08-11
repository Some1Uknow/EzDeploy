import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#1d211c] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:flex-row sm:items-end sm:justify-between lg:px-8">
        <div>
          <Link href="/" className="font-semibold tracking-[-0.03em]">EzDeploy</Link>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/55">A focused deployment workspace for public static projects. Source available for inspection.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
          <Link className="hover:text-white" href="/documentation">Deployment guide</Link>
          <a className="hover:text-white" href="https://github.com/some1uknow/ezdeploy" target="_blank" rel="noreferrer">GitHub</a>
          <Link className="hover:text-white" href="/privacy">Privacy</Link>
          <Link className="hover:text-white" href="/terms">Terms</Link>
        </nav>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/40">© {new Date().getFullYear()} EzDeploy</div>
    </footer>
  );
}
