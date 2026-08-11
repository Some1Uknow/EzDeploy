import Link from "next/link";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="border-t border-[#e5e5e5] bg-white">
      <div className="page-shell grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-16">
        <div><Brand /><p className="mt-4 max-w-sm text-sm leading-6 text-[#737373]">One-click deployments for public static projects. Open source and intentionally small.</p></div>
        <nav aria-label="Product links" className="grid content-start gap-3 text-sm"><p className="mb-1 text-xs font-medium text-[#737373]">Product</p><Link className="hover:text-[#666]" href="/#product">Features</Link><Link className="hover:text-[#666]" href="/documentation">Documentation</Link><a className="hover:text-[#666]" href="https://github.com/some1uknow/ezdeploy" target="_blank" rel="noreferrer">GitHub</a></nav>
        <nav aria-label="Legal links" className="grid content-start gap-3 text-sm"><p className="mb-1 text-xs font-medium text-[#737373]">Legal</p><Link className="hover:text-[#666]" href="/privacy">Privacy</Link><Link className="hover:text-[#666]" href="/terms">Terms</Link></nav>
      </div>
      <div className="border-t border-[#e5e5e5]"><div className="page-shell flex min-h-14 items-center justify-between gap-4 text-xs text-[#737373]"><span>© {new Date().getFullYear()} EzDeploy</span><span>MIT licensed</span></div></div>
    </footer>
  );
}
