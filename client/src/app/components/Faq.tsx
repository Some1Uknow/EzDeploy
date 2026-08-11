const questions = [
  ["What can I deploy?", "Public GitHub projects that build into a static website. EzDeploy checks compatibility before you start."],
  ["How long does a deployment take?", "Build time depends on your project. You can follow each step from the dashboard while it runs."],
  ["What happens if a build fails?", "The deployment stops, your previous projects stay untouched, and the build output remains available so you can fix the problem."],
  ["Do I get a shareable URL?", "Yes. Your URL appears in the dashboard as soon as the website is ready."],
  ["Do I need a credit card?", "No. EzDeploy is free to try during the current beta."],
];

export default function Faq() {
  return (
    <section className="border-b border-[#e5e5e5] bg-white">
      <div className="page-shell grid gap-12 py-20 lg:grid-cols-[.7fr_1.3fr] lg:py-24">
        <div><p className="eyebrow">FAQ</p><h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Questions, answered.</h2></div>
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
