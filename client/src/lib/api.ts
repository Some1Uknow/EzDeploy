export type ProjectStatus =
  | "queued"
  | "building"
  | "publishing"
  | "deployed"
  | "failed"
  | "deleting";

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  repoUrl: string;
  deployUrl?: string | null;
  status: ProjectStatus;
  createdAt: string;
  updatedAt?: string;
  deployedAt?: string | null;
  logs: Array<{ timestamp: string; message: string; status?: ProjectStatus }>;
}

export interface CreateProjectRequest {
  gitURL: string;
  slug?: string;
  name?: string;
  description?: string;
}

export interface CreateProjectResponse {
  status: "queued" | "error";
  data?: {
    projectId: string;
    projectSlug: string;
    projectName: string;
    url: string | null;
    repoUrl: string;
    status: string;
    createdAt: string;
  };
  message?: string;
}

export interface ApiResponse<T> {
  status: "success" | "error";
  data?: T;
  message?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.message || "The request could not be completed");
  }
  return body as T;
}

export const api = {
  createProject(data: CreateProjectRequest) {
    return request<CreateProjectResponse>("/api/projects", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
  getAllProjects() {
    return request<ApiResponse<Project[]>>("/api/projects");
  },
  getProject(id: string) {
    return request<ApiResponse<Project>>(`/api/projects/${encodeURIComponent(id)}`);
  },
  deleteProject(id: string) {
    return request<ApiResponse<{ id: string }>>(
      `/api/projects/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
};

export const handleApiError = (error: unknown): string =>
  error instanceof Error ? error.message : "An unexpected error occurred";

export const mapStatus = (
  status: ProjectStatus
): "success" | "error" | "pending" | "queued" | "publishing" | "deleting" => {
  if (status === "deployed") return "success";
  if (status === "failed") return "error";
  if (status === "queued") return "queued";
  if (status === "publishing") return "publishing";
  if (status === "deleting") return "deleting";
  return "pending";
};
