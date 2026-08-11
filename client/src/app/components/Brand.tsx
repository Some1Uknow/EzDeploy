import Link from "next/link";

export function EzDeployMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" aria-hidden="true">
      <path fill="currentColor" d="M3 4h15l4 4H3V4Zm0 8h11l4 4H3v-4Zm0 8h15l4 4H3v-4Z" />
      <path fill="currentColor" d="m17 3 8 8h-5V8h-3V3Z" />
    </svg>
  );
}

export default function Brand({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} aria-label="EzDeploy home" className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.035em] text-black">
      <EzDeployMark className="size-6" />
      {!compact && <span>EzDeploy</span>}
    </Link>
  );
}
