const requirements = [
  "The repository is public and hosted on github.com.",
  "package.json contains a build script.",
  "The build writes static files to dist, build, out, or public.",
  "The build finishes within 15 minutes and does not require private environment variables.",
];

export default function Documentation() {
  return (
    <section className="bg-[#fbfaf6]">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-16 lg:grid-cols-[.68fr_1.32fr] lg:px-8 lg:py-24">
        <aside>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#a83b20]">Deployment guide</p>
          <nav aria-label="On this page" className="mt-6 grid gap-2 text-sm text-[#62685f]">
            <a href="#before-you-start" className="hover:text-[#1d211c]">Before you start</a>
            <a href="#deploy" className="hover:text-[#1d211c]">Create a deployment</a>
            <a href="#limits" className="hover:text-[#1d211c]">Current limits</a>
            <a href="#failures" className="hover:text-[#1d211c]">When a build fails</a>
          </nav>
        </aside>

        <div className="max-w-3xl space-y-16">
          <section id="before-you-start" className="scroll-mt-24">
            <h2 className="text-3xl font-semibold tracking-[-0.035em]">Before you start</h2>
            <p className="mt-5 text-[#62685f]">EzDeploy currently publishes static npm projects. Check all four requirements before starting a build:</p>
            <ul className="mt-6 border-t border-[#d9d6cd]">
              {requirements.map((requirement) => (
                <li key={requirement} className="flex gap-4 border-b border-[#d9d6cd] py-4 text-sm"><span aria-hidden className="text-[#d4512f]">—</span>{requirement}</li>
              ))}
            </ul>
          </section>

          <section id="deploy" className="scroll-mt-24">
            <h2 className="text-3xl font-semibold tracking-[-0.035em]">Create a deployment</h2>
            <ol className="mt-6 space-y-5 text-[#62685f]">
              <li><strong className="text-[#1d211c]">1. Sign in.</strong> GitHub sign-in lets you browse compatible public repositories. Google sign-in can still deploy by URL.</li>
              <li><strong className="text-[#1d211c]">2. Choose the repository.</strong> Select it from the list or paste its public GitHub HTTPS URL.</li>
              <li><strong className="text-[#1d211c]">3. Name the project.</strong> The project ID uses lowercase letters, numbers, and hyphens. Leave it blank for an automatically generated ID.</li>
              <li><strong className="text-[#1d211c]">4. Watch the build.</strong> The dashboard keeps the logs, then shows the CloudFront URL after publishing completes.</li>
            </ol>
          </section>

          <section id="limits" className="scroll-mt-24">
            <h2 className="text-3xl font-semibold tracking-[-0.035em]">Current limits</h2>
            <div className="mt-6 overflow-hidden rounded-[0.5rem] border border-[#d9d6cd]">
              {[['Repository', 'Public GitHub HTTPS only'], ['Build time', '15 minutes'], ['Concurrent builds', '3 per account'], ['Output size', '500 MB total'], ['Single file', '25 MB'], ['File count', '10,000'], ['Beta capacity', '90 active or published projects'], ['Stored deployments', '200 per account; 100 shown']].map(([label, value]) => (
                <div key={label} className="grid grid-cols-2 border-b border-[#d9d6cd] px-5 py-4 text-sm last:border-0"><span className="text-[#62685f]">{label}</span><span className="font-mono text-xs sm:text-sm">{value}</span></div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-6 text-[#62685f]">Server-rendered applications, private repositories, custom environment variables, and custom domains are not supported yet.</p>
          </section>

          <section id="failures" className="scroll-mt-24">
            <h2 className="text-3xl font-semibold tracking-[-0.035em]">When a build fails</h2>
            <p className="mt-5 text-[#62685f]">Open the deployment logs and work upward from the final error. Reproduce the same commands locally with <code className="rounded bg-[#eae6dc] px-1.5 py-0.5 font-mono text-sm text-[#1d211c]">npm ci</code> and <code className="rounded bg-[#eae6dc] px-1.5 py-0.5 font-mono text-sm text-[#1d211c]">npm run build</code>. Builds that stop reporting for 30 minutes are marked failed rather than left in a stale “building” state.</p>
          </section>
        </div>
      </div>
    </section>
  );
}
