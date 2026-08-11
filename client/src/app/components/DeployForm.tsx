"use client";

import { useState } from "react";
import { Github, LoaderCircle } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { handleApiError } from "@/lib/api";
import { useGitHubRepositories, type GitHubRepository } from "@/lib/hooks/useGitHubRepositories";
import { useProjects } from "@/lib/hooks/useProjects";
import type { RepositoryCompatibility } from "@/lib/repository-compatibility";
import RepositorySelector from "./RepositorySelector";

interface DeployFormProps {
  onDeploymentStart: (deployment: { projectSlug: string; gitUrl: string; url: string | null }) => void;
  onClose?: () => void;
}

export default function DeployForm({ onDeploymentStart, onClose }: DeployFormProps) {
  const [mode, setMode] = useState<"github" | "url">("github");
  const [repository, setRepository] = useState<GitHubRepository | null>(null);
  const [gitUrl, setGitUrl] = useState("");
  const [slug, setSlug] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { createProject } = useProjects({ autoFetch: false });
  const repositories = useGitHubRepositories();

  async function connectGitHub() {
    setError("");
    try {
      await signIn.social({ provider: "github", callbackURL: "/dashboard" });
    } catch {
      setError("GitHub connection could not be started.");
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const repositoryUrl = mode === "github" ? repository?.clone_url || "" : gitUrl.trim();
    setError("");
    if (!repositoryUrl) {
      setError(mode === "github" ? "Choose a repository." : "Enter a repository URL.");
      return;
    }
    if (!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\.git)?$/.test(repositoryUrl)) {
      setError("Use a public GitHub HTTPS repository URL.");
      return;
    }
    if (slug && !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(slug)) {
      setError("Project ID must use 1–63 lowercase letters, numbers, or single hyphens.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "url") {
        const compatibilityResponse = await fetch("/api/github/repositories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repositoryUrl }),
        });
        const compatibilityBody = await compatibilityResponse.json().catch(() => ({}));
        if (!compatibilityResponse.ok) {
          throw new Error(compatibilityBody.error || "Repository compatibility could not be checked.");
        }
        const compatibility = compatibilityBody.compatibility as RepositoryCompatibility;
        if (compatibility.status !== "compatible") {
          setError(`${compatibility.label}: ${compatibility.message}`);
          return;
        }
      }
      const result = await createProject({
        gitURL: repositoryUrl,
        slug: slug || undefined,
        name: repository?.name,
      });
      onDeploymentStart({ projectSlug: result.projectSlug, gitUrl: repositoryUrl, url: result.url });
    } catch (requestError) {
      setError(handleApiError(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-[0.65rem] border border-[#d9d6cd] bg-[#fbfaf6] p-5 sm:p-7">
      <div className="grid grid-cols-2 rounded-[0.4rem] bg-[#eae6dc] p-1" aria-label="Repository input method">
        <button type="button" onClick={() => setMode("github")} aria-pressed={mode === "github"} className={`rounded-[0.3rem] px-3 py-2 text-sm font-medium ${mode === "github" ? "bg-[#fbfaf6] text-[#1d211c] shadow-sm" : "text-[#62685f]"}`}>Browse GitHub</button>
        <button type="button" onClick={() => setMode("url")} aria-pressed={mode === "url"} className={`rounded-[0.3rem] px-3 py-2 text-sm font-medium ${mode === "url" ? "bg-[#fbfaf6] text-[#1d211c] shadow-sm" : "text-[#62685f]"}`}>Paste URL</button>
      </div>

      <div className="mt-6">
        {mode === "github" ? (
          <RepositorySelector {...repositories} onSelect={setRepository} selectedId={repository?.id} onConnectGitHub={connectGitHub} />
        ) : (
          <div>
            <label htmlFor="git-url" className="text-sm font-medium">Public GitHub repository URL</label>
            <input id="git-url" type="url" value={gitUrl} onChange={(event) => setGitUrl(event.target.value)} autoComplete="url" className="mt-2 w-full rounded-[0.4rem] border border-[#c9c5bb] bg-white px-3.5 py-3 text-sm focus:border-[#d4512f]" />
            <p className="mt-2 text-xs leading-5 text-[#70766d]">Format: https://github.com/owner/repository.git. EzDeploy checks the root build configuration before starting.</p>
          </div>
        )}
      </div>

      <div className="mt-6">
        <label htmlFor="project-slug" className="text-sm font-medium">Project ID <span className="font-normal text-[#70766d]">(optional)</span></label>
        <input id="project-slug" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase())} maxLength={63} spellCheck={false} className="mt-2 w-full rounded-[0.4rem] border border-[#c9c5bb] bg-white px-3.5 py-3 font-mono text-sm focus:border-[#d4512f]" />
        <p className="mt-2 text-xs text-[#70766d]">Lowercase letters, numbers, and hyphens. A name is generated if left blank.</p>
      </div>

      {error && <p role="alert" className="mt-5 rounded-[0.4rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        {onClose && <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-[#62685f] hover:text-[#1d211c]">Cancel</button>}
        <button type="submit" disabled={submitting || (mode === "github" && !repository)} className="inline-flex min-w-36 items-center justify-center gap-2 rounded-[0.4rem] bg-[#1d211c] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#343a32] disabled:opacity-45">
          {submitting && <LoaderCircle className="size-4 animate-spin" />}{submitting ? "Starting build" : "Deploy project"}
        </button>
      </div>
    </form>
  );
}
