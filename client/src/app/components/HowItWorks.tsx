import { CheckCircle, Globe, GithubLogo, Lightning } from "@phosphor-icons/react/dist/ssr";

const capabilities = ["Connect GitHub", "Choose a project", "Watch it deploy", "Share the URL"];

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
          <h2 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">How it works</h2>
          <p className="mt-5 text-[#666]">Pick a project. EzDeploy handles the rest.</p>
        </div>
        <ol className="workflow-sequence border-t border-[#d4d4d4]">
          <li className="workflow-step workflow-step-connect grid gap-7 border-b border-[#d4d4d4] py-7 md:grid-cols-[64px_1fr_1.2fr] md:items-center md:gap-10">
            <span className="font-mono text-2xl tracking-[-0.04em]">01</span>
            <div><h3 className="font-medium">Choose a project</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">Sign in with GitHub and pick the website you want to publish.</p></div>
            <div className="workflow-fragment flex items-center gap-3 rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4"><GithubLogo size={20} weight="fill" /><span className="text-sm font-medium">Project selected</span><CheckCircle className="workflow-check ml-auto text-[#15803d]" size={19} weight="fill" /></div>
          </li>
          <li className="workflow-step workflow-step-build grid gap-7 border-b border-[#d4d4d4] py-7 md:grid-cols-[64px_1fr_1.2fr] md:items-center md:gap-10">
            <span className="font-mono text-2xl tracking-[-0.04em]">02</span>
            <div><h3 className="font-medium">We deploy it</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">EzDeploy checks, builds, and publishes your website for you.</p></div>
            <div className="workflow-fragment flex items-center gap-3 overflow-hidden rounded-lg border border-black bg-black p-4 text-white"><Lightning size={20} weight="fill" /><span className="text-sm font-medium">Deploying your website</span><span className="workflow-build-dot ml-auto size-2 rounded-full bg-[#86efac]" /></div>
          </li>
          <li className="workflow-step workflow-step-live grid gap-7 border-b border-[#d4d4d4] py-7 md:grid-cols-[64px_1fr_1.2fr] md:items-center md:gap-10">
            <span className="font-mono text-2xl tracking-[-0.04em]">03</span>
            <div><h3 className="font-medium">Share your site</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">Open the live URL from your dashboard and share it with anyone.</p></div>
            <div className="workflow-fragment flex items-center gap-3 rounded-lg border border-[#e5e5e5] p-4"><span className="relative"><Globe size={19} /><span className="workflow-live-ping absolute -right-1 -top-1 size-2 rounded-full bg-[#15803d]" /></span><span className="text-sm font-medium">Your website is live</span><CheckCircle className="ml-auto text-[#15803d]" size={19} weight="fill" /></div>
          </li>
        </ol>
      </div>
    </section>
  );
}
