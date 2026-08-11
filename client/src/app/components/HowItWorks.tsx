import { CheckCircle, Code, Globe, GithubLogo, TerminalWindow } from "@phosphor-icons/react/dist/ssr";

const capabilities = ["Public repositories", "Static output", "Isolated builds", "CloudFront delivery"];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b border-[#e5e5e5] bg-white">
      <div className="border-b border-[#e5e5e5]">
        <div className="page-shell grid grid-cols-2 divide-x divide-y divide-[#e5e5e5] sm:grid-cols-4 sm:divide-y-0">
          {capabilities.map((item) => <p key={item} className="px-4 py-5 text-center text-xs text-[#525252]">{item}</p>)}
        </div>
      </div>

      <div className="page-shell py-20 lg:py-24">
        <div className="mb-14 max-w-xl">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-5 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">From repository to URL.</h2>
          <p className="mt-5 text-[#666]">Three steps, with every meaningful state visible along the way.</p>
        </div>
        <ol className="workflow-sequence border-t border-[#d4d4d4]">
          <li className="workflow-step workflow-step-connect grid gap-7 border-b border-[#d4d4d4] py-7 md:grid-cols-[64px_1fr_1.2fr] md:items-center md:gap-10">
            <span className="font-mono text-2xl tracking-[-0.04em]">01</span>
            <div><h3 className="font-medium">Connect your repository</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">Sign in with GitHub and choose a public repository, or paste its HTTPS URL.</p></div>
            <div className="workflow-fragment flex items-center gap-3 rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4"><GithubLogo size={20} weight="fill" /><span className="text-sm font-medium">Repository selected</span><CheckCircle className="workflow-check ml-auto text-[#15803d]" size={19} weight="fill" /></div>
          </li>
          <li className="workflow-step workflow-step-build grid gap-7 border-b border-[#d4d4d4] py-7 md:grid-cols-[64px_1fr_1.2fr] md:items-center md:gap-10">
            <span className="font-mono text-2xl tracking-[-0.04em]">02</span>
            <div><h3 className="font-medium">EzDeploy builds it</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">A fresh Fargate task checks the project, installs dependencies, runs the build, and exits.</p></div>
            <div className="workflow-fragment overflow-hidden rounded-lg border border-black bg-black text-white"><div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-[11px] text-white/55"><TerminalWindow size={15} />Build output<span className="workflow-build-dot ml-auto size-1.5 rounded-full bg-[#86efac]" /></div><div className="space-y-1 px-4 py-3 font-mono text-[11px] leading-5 text-white/65"><p className="workflow-log workflow-log-one">$ npm ci</p><p className="workflow-log workflow-log-two">$ npm run build</p><p className="workflow-log workflow-log-three text-[#86efac]">Static output validated</p></div></div>
          </li>
          <li className="workflow-step workflow-step-live grid gap-7 border-b border-[#d4d4d4] py-7 md:grid-cols-[64px_1fr_1.2fr] md:items-center md:gap-10">
            <span className="font-mono text-2xl tracking-[-0.04em]">03</span>
            <div><h3 className="font-medium">Share the live site</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">The dashboard reveals the CloudFront URL after AWS confirms the distribution is deployed.</p></div>
            <div className="workflow-fragment grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border border-[#e5e5e5] p-4"><span className="relative"><Globe size={19} /><span className="workflow-live-ping absolute -right-1 -top-1 size-2 rounded-full bg-[#15803d]" /></span><span className="text-sm font-medium">Live URL ready</span><Code size={18} className="text-[#737373]" /></div>
          </li>
        </ol>
      </div>
    </section>
  );
}
