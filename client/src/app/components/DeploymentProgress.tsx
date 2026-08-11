import { Check, Circle, LoaderCircle, TriangleAlert } from "lucide-react";
import type { Project } from "@/lib/api";
import {
  formatElapsed,
  getDeploymentProgress,
  type DeploymentStageState,
} from "@/lib/deployment-progress";

interface Props {
  project: Project;
  now: number;
  pollInterval: number;
}

const stageColors: Record<DeploymentStageState, string> = {
  complete: "bg-emerald-700 text-white",
  current: "bg-[#d4512f] text-white",
  failed: "bg-red-700 text-white",
  pending: "bg-[#e0ddd4] text-[#8a8f87]",
};

export default function DeploymentProgress({ project, now, pollInterval }: Props) {
  const progress = getDeploymentProgress(project);
  const active = ["queued", "building", "publishing"].includes(project.status);

  return (
    <section
      aria-label={`Deployment progress for ${project.name}`}
      className="border-t border-[#d9d6cd] bg-[#f7f4ed] px-5 py-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div role="status" aria-live="polite" className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            {active ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin text-[#d4512f]" />
            ) : project.status === "failed" ? (
              <TriangleAlert aria-hidden className="size-4 text-red-700" />
            ) : (
              <Check aria-hidden className="size-4 text-emerald-700" />
            )}
            <h4 className="font-semibold tracking-[-0.02em]">{progress.title}</h4>
          </div>
          <p className="mt-1.5 text-sm leading-6 text-[#62685f]">{progress.detail}</p>
          {progress.reassurance && (
            <p className="mt-2 text-xs leading-5 text-[#70766d]">{progress.reassurance}</p>
          )}
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="tabular font-mono text-sm font-semibold text-[#1d211c]">
            {formatElapsed(project.createdAt, now)} elapsed
          </p>
          {active && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#70766d]">
              <span aria-hidden className="deployment-live-dot size-1.5 rounded-full bg-emerald-600" />
              Live · checking every {pollInterval / 1_000}s
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-1.5" aria-hidden>
        {progress.stages.map((stage) => (
          <div key={stage.id} className="h-1.5 overflow-hidden rounded-[2px] bg-[#dedbd3]">
            {stage.state === "complete" && <div className="h-full bg-emerald-700" />}
            {stage.state === "failed" && <div className="h-full bg-red-700" />}
            {stage.state === "current" && (
              <div className="deployment-phase-signal h-full w-1/2 bg-[#d4512f]" />
            )}
          </div>
        ))}
      </div>

      <ol className="mt-3 grid grid-cols-4 gap-2 sm:gap-4">
        {progress.stages.map((stage) => (
          <li key={stage.id} className="flex min-w-0 items-start gap-2">
            <span
              aria-hidden
              className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${stageColors[stage.state]}`}
            >
              {stage.state === "complete" ? (
                <Check className="size-2.5" strokeWidth={3} />
              ) : stage.state === "current" ? (
                <span className="deployment-current-dot size-1.5 rounded-full bg-white" />
              ) : stage.state === "failed" ? (
                <span className="text-[9px] font-bold">!</span>
              ) : (
                <Circle className="size-2" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[#343932]">{stage.label}</span>
              <span className="mt-0.5 hidden text-[11px] leading-4 text-[#7b8178] lg:block">
                {stage.description}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
