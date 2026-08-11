import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { EzDeployMark } from "./Brand";

export default function FinalCta() {
  return (
    <section className="bg-black text-white">
      <div className="page-shell flex flex-col gap-10 py-16 sm:flex-row sm:items-center sm:justify-between lg:py-20">
        <div className="flex items-center gap-5"><span className="grid size-12 place-items-center rounded-lg border border-white/20"><EzDeployMark className="size-7" /></span><div><h2 className="text-2xl font-medium tracking-[-0.04em]">Deploy your website.</h2><p className="mt-1 text-sm text-white/55">Start with a compatible public GitHub repository.</p></div></div>
        <Link href="/signin?redirect=/dashboard" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-white px-5 text-sm font-medium text-black hover:bg-[#e5e5e5]">Deploy a project <ArrowRight size={16} weight="bold" /></Link>
      </div>
    </section>
  );
}
