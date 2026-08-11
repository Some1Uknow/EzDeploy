import Link from "next/link";
import { ArrowRight, CheckCircle, GithubLogo, GlobeHemisphereWest } from "@phosphor-icons/react/dist/ssr";

const phases = [
  ["Build", "Install dependencies and run the repository build"],
  ["Upload", "Validate and upload the generated static files"],
  ["Edge publish", "Create a private S3 origin behind CloudFront"],
  ["Live", "Show the URL after AWS confirms publication"],
];

export default function Hero() {
  return (
    <section className="border-b border-[#e5e5e5] bg-white">
      <div className="page-shell grid gap-12 py-16 md:py-20 lg:grid-cols-[1.12fr_.88fr] lg:items-center lg:gap-16 lg:py-20">
        <div className="surface-enter">
          <p className="eyebrow">Static deployments from GitHub</p>
          <h1 className="mt-6 max-w-[15ch] text-[clamp(3rem,5.5vw,4.75rem)] font-semibold leading-[.96] tracking-[-0.065em] text-balance">
            Deploy your website with 1 click.
          </h1>
          <p className="mt-7 max-w-[36rem] text-lg leading-8 text-[#666] text-pretty">
            Connect a public GitHub repository. EzDeploy builds it, publishes it, and gives you a URL.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/signin?redirect=/dashboard" className="button-primary px-5">
              Deploy a project <ArrowRight size={16} weight="bold" />
            </Link>
            <Link href="#how-it-works" className="button-secondary px-5">See how it works</Link>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#737373]">Public repositories · Static output · No credit card</p>
        </div>

        <div aria-label="Example deployment workflow" className="surface-enter-delayed overflow-hidden rounded-lg border border-[#d4d4d4] bg-white shadow-[0_18px_45px_rgba(0,0,0,.06)]">
          <div className="flex items-center justify-between border-b border-[#e5e5e5] px-5 py-3.5">
            <span className="text-xs font-medium text-[#525252]">Example workflow</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#737373]"><span className="size-1.5 rounded-full bg-[#16a34a]" />Complete</span>
          </div>
          <div className="flex items-center gap-3 border-b border-[#e5e5e5] px-5 py-4">
            <span className="grid size-8 place-items-center rounded-md border border-[#e5e5e5]"><GithubLogo size={17} weight="fill" /></span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">some1uknow/ezdeploy-react-test</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#737373]">main · public repository</p>
            </div>
          </div>
          <ol className="px-5 py-2">
            {phases.map(([title, body], index) => (
              <li key={title} className="relative flex gap-3 py-3.5">
                {index < phases.length - 1 && <span aria-hidden className="absolute left-[9px] top-8 h-[calc(100%-1rem)] w-px bg-[#d4d4d4]" />}
                <CheckCircle className="relative z-10 mt-0.5 shrink-0 bg-white text-[#15803d]" size={19} weight="fill" />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-[#737373]">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-3 border-t border-[#e5e5e5] bg-[#fafafa] px-5 py-4">
            <GlobeHemisphereWest size={18} className="shrink-0 text-[#525252]" />
            <div>
              <p className="text-xs font-medium">Dedicated CloudFront URL</p>
              <p className="mt-0.5 text-[11px] text-[#737373]">Created only after the edge distribution is ready</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
