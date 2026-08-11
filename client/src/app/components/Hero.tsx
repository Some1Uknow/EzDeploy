import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="overflow-hidden border-b border-[#d9d6cd]">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-20 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-28">
        <div>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-[#a83b20]">Public static projects · GitHub</p>
          <h1 className="max-w-[12ch] text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-balance sm:text-6xl lg:text-7xl">
            Ship the site. Keep the build in view.
          </h1>
          <p className="mt-7 max-w-[58ch] text-lg leading-8 text-[#62685f] text-pretty">
            Choose a public GitHub repository, follow the build output as it happens, and get a shareable URL when the static bundle is ready.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link href="/signin?redirect=/dashboard" className="inline-flex items-center gap-2 rounded-[0.45rem] bg-[#d4512f] px-5 py-3 font-medium text-white hover:bg-[#a83b20] active:translate-y-px">
              Deploy a project <ArrowRight className="size-4" />
            </Link>
            <Link href="/documentation" className="font-medium text-[#1d211c] underline decoration-[#bbb6aa] hover:decoration-[#d4512f]">Read the deployment guide</Link>
          </div>
          <p className="mt-6 text-sm text-[#70766d]">Built for public npm projects that produce a static output directory. No credit card required.</p>
        </div>

        <div className="relative lg:translate-x-8">
          <div aria-label="Example deployment output" className="overflow-hidden rounded-[0.75rem] border border-[#2d322b] bg-[#1d211c] shadow-[0_28px_80px_rgba(54,48,36,0.18)]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 text-xs text-white/60">
              <span className="font-mono">field-notes / main</span>
              <span className="rounded-[0.25rem] bg-[#d4512f]/20 px-2 py-1 text-[#f3ae9c]">building</span>
            </div>
            <div className="space-y-4 p-6 font-mono text-[13px] leading-6 sm:p-8">
              <p className="text-white/45"><span className="mr-4 text-white/25">01</span>Repository cloned</p>
              <p className="text-white/70"><span className="mr-4 text-white/25">02</span>npm ci</p>
              <p className="text-white/70"><span className="mr-4 text-white/25">03</span>npm run build</p>
              <p className="text-[#f3ae9c]"><span className="mr-4 text-white/25">04</span>Uploading 37 build files</p>
              <div className="mt-7 border-t border-white/10 pt-5">
                <p className="text-white">Publishing to CloudFront</p>
                <p className="mt-1 text-[#a9bca3]">The public URL appears when propagation finishes.</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-8 -left-10 -z-10 h-40 w-40 rounded-full bg-[#d4512f]/15 blur-3xl" />
        </div>
      </div>
    </section>
  );
}
