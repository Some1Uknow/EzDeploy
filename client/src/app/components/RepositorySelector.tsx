"use client";

import { useState } from "react";
import { Github, Search } from "lucide-react";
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
  const visible = repositories.filter((repository) =>
    `${repository.full_name} ${repository.description || ""}`.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <div aria-label="Loading repositories" className="space-y-2">{[1,2,3].map((item) => <div key={item} className="h-20 animate-pulse rounded-[0.4rem] bg-[#e8e4da]" />)}</div>;
  if (!hasGitHubConnection) return (
    <div className="rounded-[0.5rem] border border-[#d9d6cd] p-6 text-center">
      <Github className="mx-auto size-6" /><p className="mt-3 text-sm text-[#62685f]">Connect GitHub to browse compatible public repositories.</p>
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
      <div id="repository-list" className="mt-3 max-h-72 space-y-2 overflow-y-auto" role="radiogroup" aria-label="Deployable repositories">
        {visible.length ? visible.map((repository) => (
          <button key={repository.id} type="button" role="radio" aria-checked={selectedId === repository.id} onClick={() => onSelect(repository)} className={`w-full rounded-[0.45rem] border p-4 text-left ${selectedId === repository.id ? "border-[#d4512f] bg-[#fff6f2]" : "border-[#d9d6cd] bg-white hover:border-[#aaa69c]"}`}>
            <div className="flex items-start justify-between gap-4"><span className="font-medium">{repository.full_name}</span><span className="shrink-0 font-mono text-[11px] text-[#70766d]">{repository.language || "Web"}</span></div>
            {repository.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#62685f]">{repository.description}</p>}
            <p className="mt-2 text-[11px] text-[#7b8178]">{updatedLabel(repository.pushed_at)}</p>
          </button>
        )) : <p className="rounded-[0.4rem] border border-[#d9d6cd] p-5 text-center text-sm text-[#62685f]">{query ? "No repositories match this search." : "No compatible public repositories were found."}</p>}
      </div>
    </div>
  );
}
