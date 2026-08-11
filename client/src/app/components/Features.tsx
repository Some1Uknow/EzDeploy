const capabilities = [
  { number: "01", title: "Repository checks before the build", body: "EzDeploy accepts public GitHub HTTPS repositories and checks for a build script before showing connected repositories." },
  { number: "02", title: "A fresh, isolated build task", body: "Each deployment runs in its own ECS task. The worker installs dependencies, runs the project build, and stops after publishing the output." },
  { number: "03", title: "Build output you can actually inspect", body: "Worker messages appear on the deployment while it runs and stay attached to the project for later troubleshooting." },
  { number: "04", title: "Private storage, public delivery", body: "S3 stays private while CloudFront serves each project from an isolated HTTPS address with no custom domain required." },
];

export default function Features() {
  return (
    <section id="features" className="border-b border-[#d9d6cd] bg-[#fbfaf6] scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#a83b20]">What happens after “Deploy”</p>
            <h2 className="mt-5 max-w-[12ch] text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-balance sm:text-5xl">A small workflow with visible edges.</h2>
            <p className="mt-6 max-w-[46ch] text-[#62685f]">No mystery progress bars or fabricated platform numbers. The dashboard shows the repository, current state, logs, age, and resulting URL.</p>
          </div>
          <ol className="border-t border-[#d9d6cd]">
            {capabilities.map((item) => (
              <li key={item.number} className="grid gap-3 border-b border-[#d9d6cd] py-7 sm:grid-cols-[3rem_1fr_1.25fr] sm:gap-6">
                <span className="font-mono text-xs text-[#a83b20]">{item.number}</span>
                <h3 className="font-semibold tracking-[-0.02em]">{item.title}</h3>
                <p className="text-sm leading-6 text-[#62685f]">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
