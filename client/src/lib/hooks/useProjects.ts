import { useCallback, useEffect, useState } from "react";
import { api, handleApiError, type CreateProjectRequest, type Project } from "../api";

interface UseProjectsOptions {
  autoFetch?: boolean;
}

export function useProjects(options: UseProjectsOptions = {}) {
  const { autoFetch = true } = options;
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getAllProjects();
      if (response.status !== "success" || !response.data) {
        throw new Error(response.message || "Deployments could not be loaded");
      }
      setProjects(response.data);
    } catch (requestError) {
      setError(handleApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = useCallback(
    async (data: CreateProjectRequest) => {
      const response = await api.createProject(data);
      if (response.status !== "queued" || !response.data) {
        throw new Error(response.message || "Deployment could not be started");
      }
      await refetch();
      return {
        projectSlug: response.data.projectSlug,
        url: response.data.url,
        projectName: response.data.projectName,
      };
    },
    [refetch]
  );

  const deleteProject = useCallback(async (id: string) => {
    await api.deleteProject(id);
    setProjects((current) => current.filter((project) => project.id !== id));
  }, []);

  useEffect(() => {
    if (autoFetch) void refetch();
  }, [autoFetch, refetch]);

  return { projects, loading, error, refetch, createProject, deleteProject };
}

export function useProject(id: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.getProject(id);
      if (response.status !== "success" || !response.data) {
        throw new Error(response.message || "Project could not be loaded");
      }
      setProject(response.data);
    } catch (requestError) {
      setError(handleApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { project, loading, error, refetch };
}
