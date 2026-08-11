import { CloudCheck, GitBranch, ListChecks, ShieldCheck } from "@phosphor-icons/react/dist/ssr";

const features = [
  { icon: ListChecks, title: "Know before you start", body: "EzDeploy checks whether your project is ready and explains what needs attention." },
  { icon: ShieldCheck, title: "A clean build every time", body: "Each deployment starts fresh, so one project cannot interfere with another." },
  { icon: GitBranch, title: "Watch it happen", body: "See what EzDeploy is doing and keep the build output if something goes wrong." },
  { icon: CloudCheck, title: "Ready to share", body: "Open your published website from the dashboard as soon as it is live." },
];

export default function Features() {
  return (
    <section id="product" className="scroll-mt-20 border-b border-[#e5e5e5] bg-[#fafafa]">
      <div className="page-shell py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="eyebrow">Built for clarity</p>
            <h2 className="mt-5 max-w-[12ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl">Nothing important is hidden.</h2>
            <p className="mt-6 max-w-sm text-sm leading-6 text-[#666]">You always know whether your project is ready, what is happening, and when your website is live.</p>
          </div>
          <div className="grid border-l border-t border-[#d4d4d4] sm:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <article key={title} className="min-h-52 border-b border-r border-[#d4d4d4] bg-white p-7 sm:p-8">
                <Icon size={25} weight="regular" />
                <h3 className="mt-10 font-medium tracking-[-0.02em]">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#737373]">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
