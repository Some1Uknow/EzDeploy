"use client";

import { useState } from "react";
import { CheckCircle2, CircleX, Github, Search, Wrench } from "lucide-react";
import type { GitHubRepository } from "@/lib/hooks/useGitHubRepositories";

interface Props {
  repositories: GitHubRepository[];
  loading: boolean;
  error: string | null;
  hasGitHubConnection: boolean;
  refetch: () => Promise<void>;
  onConnectGitHub: () => void;
  onSelect: (repository: GitHubRepository) => void;
  selectedId?: number;
}

function updatedLabel(date: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));
  if (days === 0) return "Pushed today";
  if (days === 1) return "Pushed yesterday";
  if (days < 30) return `Pushed ${days} days ago`;
  return `Pushed ${new Date(date).toLocaleDateString(undefined, { month: "short", year: "numeric" })}`;
}

export default function RepositorySelector({ repositories, loading, error, hasGitHubConnection, refetch, onConnectGitHub, onSelect, selectedId }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "compatible" | "attention">("all");
  const visible = repositories.filter((repository) =>
    `${repository.full_name} ${repository.description || ""} ${repository.compatibility.framework}`.toLowerCase().includes(query.toLowerCase()) &&
    (filter === "all" ||
      (filter === "compatible" && repository.compatibility.status === "compatible") ||
      (filter === "attention" && repository.compatibility.status !== "compatible"))
  );
  const readyCount = repositories.filter((repository) => repository.compatibility.status === "compatible").length;
  const attentionCount = repositories.length - readyCount;

  if (loading) return <div aria-label="Loading repositories" className="space-y-2">{[1,2,3].map((item) => <div key={item} className="h-20 animate-pulse rounded-[0.4rem] bg-[#e8e4da]" />)}</div>;
  if (!hasGitHubConnection) return (
    <div className="rounded-[0.5rem] border border-[#d9d6cd] p-6 text-center">
      <Github className="mx-auto size-6" /><p className="mt-3 text-sm text-[#62685f]">Connect GitHub to inspect your public repositories before deployment.</p>
      <button type="button" onClick={onConnectGitHub} className="mt-4 rounded-[0.4rem] bg-[#1d211c] px-4 py-2.5 text-sm font-medium text-white">Connect GitHub</button>
    </div>
  );
  if (error) return (
    <div role="alert" className="rounded-[0.5rem] border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      <p>{error}</p><button type="button" onClick={() => void refetch()} className="mt-3 font-semibold underline">Try again</button>
    </div>
  );

  return (
    <div>
      <label htmlFor="repository-search" className="text-sm font-medium">Repository</label>
      <div className="relative mt-2"><Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-[#7b8178]" /><input id="repository-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full rounded-[0.4rem] border border-[#c9c5bb] bg-white py-3 pl-10 pr-3 text-sm" aria-controls="repository-list" /></div>
      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Repository filters">
        {([
          ["all", `All ${repositories.length}`],
          ["compatible", `Ready ${readyCount}`],
          ["attention", `Needs attention ${attentionCount}`],
        ] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-[0.35rem] px-3 py-1.5 text-xs font-medium ${filter === value ? "bg-[#1d211c] text-white" : "border border-[#d9d6cd] bg-white text-[#62685f] hover:border-[#aaa69c]"}`}>{label}</button>
        ))}
      </div>
      <p className="mt-3 text-xs leading-5 text-[#62685f]">Only repositories marked Ready can be deployed. Next.js requires a verified static export.</p>
      <div id="repository-list" className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1" role="listbox" aria-label="Repository compatibility">
        {visible.length ? visible.map((repository) => {
          const compatibility = repository.compatibility;
          const selectable = compatibility.status === "compatible";
          const Icon = selectable ? CheckCircle2 : compatibility.status === "configuration-required" ? Wrench : CircleX;
          const content = (
            <>
              <div className="flex min-w-0 items-start justify-between gap-3">
                <span className="min-w-0 truncate font-medium">{repository.full_name}</span>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-[0.3rem] px-2 py-1 text-[11px] font-semibold ${selectable ? "bg-emerald-50 text-emerald-800" : compatibility.status === "configuration-required" ? "bg-amber-50 text-amber-900" : "bg-red-50 text-red-800"}`}><Icon className="size-3.5" />{compatibility.label}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#70766d]"><span>{compatibility.framework}</span><span>{updatedLabel(repository.pushed_at)}</span></div>
              <p className="mt-2 text-xs leading-5 text-[#62685f]">{compatibility.message}</p>
            </>
          );
          return selectable ? (
            <button key={repository.id} type="button" role="option" aria-selected={selectedId === repository.id} onClick={() => onSelect(repository)} className={`w-full rounded-[0.45rem] border p-4 text-left ${selectedId === repository.id ? "border-[#d4512f] bg-[#fff6f2]" : "border-[#d9d6cd] bg-white hover:border-[#aaa69c]"}`}>{content}</button>
          ) : (
            <div key={repository.id} role="option" aria-selected="false" aria-disabled="true" className="w-full rounded-[0.45rem] border border-[#dedbd3] bg-[#f6f3ec] p-4 text-left opacity-90">{content}</div>
          );
        }) : <p className="rounded-[0.4rem] border border-[#d9d6cd] p-5 text-center text-sm text-[#62685f]">{query ? "No repositories match this search and filter." : "No repositories match this filter."}</p>}
      </div>
    </div>
  );
}
