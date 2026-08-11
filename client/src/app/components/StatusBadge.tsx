interface Props {
  status: "success" | "error" | "pending" | "queued" | "publishing" | "deleting";
}

const labels = { success: "Ready", error: "Failed", pending: "Building", queued: "Queued", publishing: "Publishing", deleting: "Deleting" };
const styles = {
  success: "bg-emerald-100 text-emerald-900",
  error: "bg-red-100 text-red-900",
  pending: "bg-amber-100 text-amber-950",
  queued: "bg-[#e8e4da] text-[#565c53]",
  publishing: "bg-blue-100 text-blue-950",
  deleting: "bg-[#e8e4da] text-[#565c53]",
};

export default function StatusBadge({ status }: Props) {
  return <span className={`inline-flex items-center gap-1.5 rounded-[0.25rem] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${styles[status]}`}><span aria-hidden className={`size-1.5 rounded-full ${["pending", "publishing"].includes(status) ? "animate-pulse bg-current" : "bg-current"}`} />{labels[status]}</span>;
}
