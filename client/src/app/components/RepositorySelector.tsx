"use client";

import { useState } from "react";
import { CheckCircle, GithubLogo, MagnifyingGlass, Wrench, XCircle } from "@phosphor-icons/react";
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

  if (loading) return <div aria-label="Loading repositories" className="space-y-2">{[1,2,3].map((item) => <div key={item} className="h-20 animate-pulse rounded-md border border-[#e5e5e5] bg-[#fafafa]" />)}</div>;
  if (!hasGitHubConnection) return (
    <div className="rounded-lg border border-[#d4d4d4] bg-[#fafafa] p-7 text-center">
      <GithubLogo className="mx-auto" size={24} weight="fill" /><p className="mt-3 text-sm text-[#666]">Connect GitHub to inspect your public repositories before deployment.</p>
      <button type="button" onClick={onConnectGitHub} className="button-primary mt-5">Connect GitHub</button>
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
      <div className="relative mt-2"><MagnifyingGlass className="pointer-events-none absolute left-3 top-3.5 text-[#737373]" size={16} /><input id="repository-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full rounded-md border border-[#d4d4d4] bg-white py-3 pl-10 pr-3 text-sm focus:border-black" aria-controls="repository-list" /></div>
      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Repository filters">
        {([
          ["all", `All ${repositories.length}`],
          ["compatible", `Ready ${readyCount}`],
          ["attention", `Needs attention ${attentionCount}`],
        ] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${filter === value ? "bg-black text-white" : "border border-[#d4d4d4] bg-white text-[#666] hover:border-[#a3a3a3] hover:text-black"}`}>{label}</button>
        ))}
      </div>
      <p className="mt-3 text-xs leading-5 text-[#737373]">Only repositories marked Ready can be deployed. Next.js requires a verified static export.</p>
      <div id="repository-list" className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1" role="listbox" aria-label="Repository compatibility">
        {visible.length ? visible.map((repository) => {
          const compatibility = repository.compatibility;
          const selectable = compatibility.status === "compatible";
          const Icon = selectable ? CheckCircle : compatibility.status === "configuration-required" ? Wrench : XCircle;
          const content = (
            <>
              <div className="flex min-w-0 items-start justify-between gap-3">
                <span className="min-w-0 truncate font-medium">{repository.full_name}</span>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${selectable ? "bg-emerald-50 text-emerald-800" : compatibility.status === "configuration-required" ? "bg-amber-50 text-amber-900" : "bg-red-50 text-red-800"}`}><Icon size={14} weight={selectable ? "fill" : "regular"} />{compatibility.label}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#737373]"><span>{compatibility.framework}</span><span>{updatedLabel(repository.pushed_at)}</span></div>
              <p className="mt-2 text-xs leading-5 text-[#666]">{compatibility.message}</p>
            </>
          );
          return selectable ? (
            <button key={repository.id} type="button" role="option" aria-selected={selectedId === repository.id} onClick={() => onSelect(repository)} className={`w-full rounded-md border p-4 text-left ${selectedId === repository.id ? "border-black bg-[#fafafa] shadow-[0_0_0_1px_#000]" : "border-[#d4d4d4] bg-white hover:border-[#a3a3a3]"}`}>{content}</button>
          ) : (
            <div key={repository.id} role="option" aria-selected="false" aria-disabled="true" className="w-full rounded-md border border-[#e5e5e5] bg-[#fafafa] p-4 text-left opacity-85">{content}</div>
          );
        }) : <p className="rounded-md border border-[#d4d4d4] p-5 text-center text-sm text-[#666]">{query ? "No repositories match this search and filter." : "No repositories match this filter."}</p>}
      </div>
    </div>
  );
}
