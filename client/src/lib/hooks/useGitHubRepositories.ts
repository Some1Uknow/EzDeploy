import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import type { RepositoryCompatibility } from "@/lib/repository-compatibility";

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  clone_url: string;
  private: false;
  fork: boolean;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  owner: { login: string; avatar_url: string };
  compatibility: RepositoryCompatibility;
}

export function useGitHubRepositories() {
  const { data: session } = useSession();
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasGitHubConnection, setHasGitHubConnection] = useState(true);

  const refetch = useCallback(async () => {
    if (!session?.user) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/github/repositories", { cache: "no-store" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 404) setHasGitHubConnection(false);
        throw new Error(body.error || "Repositories could not be loaded");
      }
      setHasGitHubConnection(true);
      setRepositories(body.repositories || []);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Repositories could not be loaded"
      );
    } finally {
      setLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { repositories, loading, error, hasGitHubConnection, refetch };
}
