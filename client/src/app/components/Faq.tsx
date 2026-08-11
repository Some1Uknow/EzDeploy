const questions = [
  ["What projects can I deploy?", "Public GitHub projects with a root package.json, an npm build script, and static output in dist, build, out, or public."],
  ["Does the build container keep running?", "No. EzDeploy starts one Fargate task for the deployment. It exits after the build succeeds, fails, or reaches the timeout."],
  ["Do I need a custom domain?", "No. The EzDeploy frontend uses its vercel.app address, and each published project receives a CloudFront address."],
  ["Why can edge publishing take several minutes?", "CloudFront distribution creation is asynchronous. EzDeploy keeps the project in Edge publish and does not call it live until AWS confirms the distribution is deployed."],
  ["What is not supported yet?", "Private repositories, monorepo app selection, server-rendered applications, runtime project secrets, and custom domains are outside the current beta."],
];

export default function Faq() {
  return (
    <section className="border-b border-[#e5e5e5] bg-white">
      <div className="page-shell grid gap-12 py-20 lg:grid-cols-[.7fr_1.3fr] lg:py-24">
        <div><p className="eyebrow">FAQ</p><h2 className="mt-5 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">The short version.</h2></div>
        <div className="border-t border-[#d4d4d4]">
          {questions.map(([question, answer]) => (
            <details key={question} className="group border-b border-[#d4d4d4]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {question}<span aria-hidden className="text-xl font-light text-[#737373] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-6 pr-12 text-sm leading-6 text-[#666]">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
