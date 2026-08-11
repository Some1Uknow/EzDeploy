interface Props {
  status: "success" | "error" | "pending" | "queued" | "publishing" | "deleting";
}

const labels = { success: "Ready", error: "Failed", pending: "Building", queued: "Queued", publishing: "Publishing", deleting: "Deleting" };
const styles = {
  success: "border border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border border-red-200 bg-red-50 text-red-800",
  pending: "border border-[#d4d4d4] bg-white text-black",
  queued: "border border-[#e5e5e5] bg-[#fafafa] text-[#525252]",
  publishing: "border border-blue-200 bg-blue-50 text-blue-800",
  deleting: "border border-[#e5e5e5] bg-[#fafafa] text-[#525252]",
};

export default function StatusBadge({ status }: Props) {
  return <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${styles[status]}`}><span aria-hidden className={`size-1.5 rounded-full ${["pending", "publishing"].includes(status) ? "animate-pulse bg-current" : "bg-current"}`} />{labels[status]}</span>;
}
