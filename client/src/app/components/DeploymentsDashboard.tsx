"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ExternalLink, GitBranch, RefreshCw, Trash2 } from "lucide-react";
import { config } from "@/lib/config";
import { mapStatus, type Project } from "@/lib/api";
import { useProjects } from "@/lib/hooks/useProjects";
import StatusBadge from "./StatusBadge";

interface Props { onNewDeployment: () => void }

function relativeTime(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function repositoryName(url: string) {
  return url.split("/").pop()?.replace(/\.git$/, "") || url;
}

export default function DeploymentsDashboard({ onNewDeployment }: Props) {
  const { projects, loading, error, refetch, deleteProject } = useProjects();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const activeIds = useMemo(
    () => projects.filter((project) => ["queued", "building", "publishing"].includes(project.status)).map((project) => project.id),
    [projects]
  );
  const activeKey = activeIds.join(",");

  useEffect(() => {
    if (!activeIds.length) return;
    const interval = window.setInterval(() => void refetch(), config.deploymentPollInterval);
    return () => window.clearInterval(interval);
  }, [activeKey, refetch]);

  async function remove(project: Project) {
    setActionError("");
    setDeleting(project.id);
    try {
      await deleteProject(project.id);
      setConfirmDelete(null);
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : "Deployment could not be deleted");
    } finally {
      setDeleting(null);
    }
  }

  if (loading && !projects.length) {
    return <div aria-label="Loading deployments" className="space-y-3">{[1,2,3].map((item) => <div key={item} className="h-28 animate-pulse rounded-[0.55rem] bg-[#e7e3d9]" />)}</div>;
  }
  if (error && !projects.length) {
    return <div role="alert" className="rounded-[0.55rem] border border-red-200 bg-red-50 p-7"><h3 className="font-semibold text-red-950">Deployments could not be loaded</h3><p className="mt-2 text-sm text-red-800">{error}</p><button onClick={() => void refetch()} className="mt-5 inline-flex items-center gap-2 rounded-[0.4rem] bg-red-900 px-4 py-2.5 text-sm font-medium text-white"><RefreshCw className="size-4" />Try again</button></div>;
  }
  if (!projects.length) {
    return <div className="rounded-[0.65rem] border border-dashed border-[#bcb8ae] bg-[#fbfaf6] px-6 py-14 text-center"><p className="text-xl font-semibold tracking-[-0.025em]">Nothing deployed yet</p><p className="mx-auto mt-2 max-w-md text-sm text-[#62685f]">Start with a public GitHub project that produces a static build.</p><button onClick={onNewDeployment} className="mt-6 rounded-[0.4rem] bg-[#1d211c] px-5 py-2.5 text-sm font-medium text-white">Create the first deployment</button></div>;
  }

  return (
    <div className="space-y-3">
      {(actionError || error) && <p role="alert" className="rounded-[0.4rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{actionError || error}</p>}
      {projects.map((project) => {
        const status = mapStatus(project.status);
        const active = ["queued", "pending", "publishing", "deleting"].includes(status);
        const entries = project.logs;
        return (
          <article key={project.id} className="overflow-hidden rounded-[0.55rem] border border-[#d9d6cd] bg-[#fbfaf6]">
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3"><h3 className="truncate font-semibold tracking-[-0.02em]">{project.name}</h3><StatusBadge status={status} /></div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#70766d]">
                  <span className="inline-flex items-center gap-1.5"><GitBranch className="size-3.5" />{repositoryName(project.repoUrl)}</span>
                  <time dateTime={project.createdAt}>{relativeTime(project.createdAt)}</time>
                  <span className="font-mono">{project.id}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {project.deployUrl && status === "success" && <a href={project.deployUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-[0.35rem] bg-[#1d211c] px-3 py-2 text-xs font-medium text-white">Open site <ExternalLink className="size-3.5" /></a>}
                {entries.length > 0 && <button onClick={() => setExpanded(expanded === project.id ? null : project.id)} aria-expanded={expanded === project.id} className="inline-flex items-center gap-1.5 rounded-[0.35rem] border border-[#c9c5bb] px-3 py-2 text-xs font-medium"><ChevronDown className={`size-3.5 ${expanded === project.id ? "rotate-180" : ""}`} />Logs</button>}
                {!active && confirmDelete !== project.id && <button onClick={() => setConfirmDelete(project.id)} aria-label={`Delete ${project.name}`} className="grid size-8 place-items-center rounded-[0.35rem] text-[#70766d] hover:bg-red-50 hover:text-red-800"><Trash2 className="size-4" /></button>}
              </div>
            </div>
            {confirmDelete === project.id && <div className="flex flex-col gap-3 border-t border-red-200 bg-red-50 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"><p className="text-red-900">Delete this deployment and its published files? This cannot be undone.</p><div className="flex gap-2"><button onClick={() => setConfirmDelete(null)} className="px-3 py-2 font-medium text-red-900">Cancel</button><button onClick={() => void remove(project)} disabled={deleting === project.id} className="rounded-[0.35rem] bg-red-900 px-3 py-2 font-medium text-white disabled:opacity-50">{deleting === project.id ? "Deleting" : "Delete"}</button></div></div>}
            {expanded === project.id && <div className="border-t border-[#d9d6cd] bg-[#1d211c] p-5 font-mono text-xs leading-6 text-white/70"><div className="max-h-64 overflow-auto" aria-live="polite">{entries.map((entry, index) => <p key={`${entry.timestamp}-${index}`}><time className="mr-3 text-white/30">{new Date(entry.timestamp).toLocaleTimeString()}</time>{entry.message}</p>)}</div></div>}
          </article>
        );
      })}
    </div>
  );
}
