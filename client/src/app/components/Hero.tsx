import Link from "next/link";
import { ArrowRight, CheckCircle, GithubLogo, GlobeHemisphereWest, Lightning } from "@phosphor-icons/react/dist/ssr";

const phases = [
  { icon: GithubLogo, title: "Choose a project", body: "Pick a compatible public GitHub repository." },
  { icon: Lightning, title: "We deploy it", body: "EzDeploy builds and publishes your website." },
  { icon: GlobeHemisphereWest, title: "Share your URL", body: "Open your live site and send the link." },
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
          <p className="mt-5 text-xs leading-5 text-[#737373]">Public repositories · Static websites · No credit card</p>
        </div>

        <div aria-label="How EzDeploy works" className="surface-enter-delayed overflow-hidden rounded-lg border border-[#d4d4d4] bg-white shadow-[0_18px_45px_rgba(0,0,0,.06)]">
          <div className="border-b border-[#e5e5e5] px-5 py-4">
            <h2 className="text-sm font-medium">How it works</h2>
          </div>
          <ol className="px-5 py-3">
            {phases.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className={`hero-workflow-step hero-workflow-step-${index + 1} relative flex gap-4 rounded-lg px-3 py-4`}>
                {index < phases.length - 1 && <span aria-hidden className="absolute left-[30px] top-12 h-[calc(100%-1.25rem)] w-px bg-[#d4d4d4]" />}
                <span className="hero-workflow-icon relative z-10 grid size-9 shrink-0 place-items-center rounded-md border border-[#d4d4d4] bg-white">
                  <Icon size={18} weight={index === 0 ? "fill" : "regular"} />
                  <CheckCircle className="hero-workflow-check absolute -bottom-1 -right-1 bg-white text-[#15803d]" size={14} weight="fill" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-[#737373]">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="hero-workflow-result flex items-center gap-3 border-t border-[#e5e5e5] bg-[#fafafa] px-5 py-4">
            <span className="hero-workflow-live-dot size-2 rounded-full bg-[#15803d]" />
            <p className="text-xs font-medium">Your website is live</p>
          </div>
        </div>
      </div>
    </section>
  );
}
