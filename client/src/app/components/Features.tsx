import { CloudCheck, GitBranch, ListChecks, ShieldCheck } from "@phosphor-icons/react/dist/ssr";

const features = [
  { icon: ListChecks, title: "Know before you deploy", body: "Repository checks explain whether the project is ready, needs static-export configuration, or is not supported." },
  { icon: ShieldCheck, title: "One isolated build", body: "Every deployment runs in a fresh, unprivileged Fargate task that exits after success, failure, or timeout." },
  { icon: GitBranch, title: "Follow every phase", body: "Queue, build, upload, edge publication, and retained build output stay attached to the project." },
  { icon: CloudCheck, title: "Publish behind CloudFront", body: "Static files stay in private S3 storage and become public through a dedicated CloudFront address." },
];

export default function Features() {
  return (
    <section id="product" className="scroll-mt-20 border-b border-[#e5e5e5] bg-[#fafafa]">
      <div className="page-shell py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="eyebrow">Built for clarity</p>
            <h2 className="mt-5 max-w-[12ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl">Nothing important is hidden.</h2>
            <p className="mt-6 max-w-sm text-sm leading-6 text-[#666]">EzDeploy is narrow on purpose: public repositories, static output, visible build state, and a real URL.</p>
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
