const stages = [
  ["01", "Authenticated request", "The Next.js gateway reads your session and forwards only your verified user ID."],
  ["02", "Isolated build", "The API starts one Fargate task with a short-lived callback token and no AWS task role."],
  ["03", "Static publish", "The worker uploads the generated bundle to a project-specific S3 prefix."],
  ["04", "Private delivery", "CloudFront publishes that private prefix at an isolated HTTPS address."],
];

export default function Architecture() {
  return (
    <section className="border-b border-[#d9d6cd] bg-[#1d211c] text-white">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#f3ae9c]">Request path</p>
        <h1 className="mt-5 max-w-[14ch] text-4xl font-semibold leading-[1.03] tracking-[-0.045em] text-balance sm:text-5xl">Know where your code goes.</h1>
        <ol className="mt-12 grid border-l border-white/15 sm:grid-cols-2 lg:grid-cols-4 lg:border-l-0 lg:border-t">
          {stages.map(([number, title, body]) => (
            <li key={number} className="border-b border-r border-white/15 p-6 lg:border-b-0">
              <span className="font-mono text-xs text-[#f3ae9c]">{number}</span>
              <h2 className="mt-8 font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-white/55">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
