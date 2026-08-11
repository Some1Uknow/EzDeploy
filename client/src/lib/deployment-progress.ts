import type { Project, ProjectStatus } from "@/lib/api";

export type DeploymentStageState = "complete" | "current" | "pending" | "failed";

export interface DeploymentStage {
  id: "queue" | "build" | "upload" | "edge";
  label: string;
  description: string;
  state: DeploymentStageState;
}

export interface DeploymentProgress {
  title: string;
  detail: string;
  reassurance: string | null;
  stages: DeploymentStage[];
}

const stageDefinitions = [
  {
    id: "queue",
    label: "Queue",
    description: "Assign an isolated builder",
  },
  {
    id: "build",
    label: "Build",
    description: "Install and compile",
  },
  {
    id: "upload",
    label: "Upload",
    description: "Transfer static files",
  },
  {
    id: "edge",
    label: "Edge publish",
    description: "Activate CloudFront",
  },
] as const;

function hasLog(project: Project, pattern: RegExp) {
  return project.logs.some((entry) => pattern.test(entry.message));
}

function activeStageIndex(project: Project) {
  if (project.status === "deployed") return stageDefinitions.length;
  if (project.status === "publishing") return 3;
  if (
    project.status === "building" &&
    hasLog(project, /uploading \d+ build files?/i)
  ) {
    return 2;
  }
  if (project.status === "building") return 1;
  if (project.status === "failed") {
    if (hasLog(project, /uploading \d+ build files?|build files uploaded/i)) return 2;
    if (hasLog(project, /build started|repository downloaded|npm run build/i)) return 1;
  }
  return 0;
}

function stageState(
  index: number,
  activeIndex: number,
  status: ProjectStatus
): DeploymentStageState {
  if (status === "deployed") return "complete";
  if (index < activeIndex) return "complete";
  if (index > activeIndex) return "pending";
  return status === "failed" ? "failed" : "current";
}

export function getDeploymentProgress(project: Project): DeploymentProgress {
  const activeIndex = activeStageIndex(project);
  const stages = stageDefinitions.map((stage, index) => ({
    ...stage,
    state: stageState(index, activeIndex, project.status),
  }));

  if (project.status === "queued") {
    return {
      title: "Waiting for a build worker",
      detail: "Your deployment is queued for an isolated Fargate task.",
      reassurance: "No action is needed. This normally starts within a minute.",
      stages,
    };
  }
  if (project.status === "building") {
    if (activeIndex === 2) {
      return {
        title: "Uploading static files",
        detail: "The build passed. EzDeploy is transferring its output to private storage.",
        reassurance: "CloudFront publishing begins automatically when this upload finishes.",
        stages,
      };
    }
    return {
      title: "Building your repository",
      detail: "The worker is installing dependencies and running the repository build command.",
      reassurance: "Live command output appears below as the worker reports it.",
      stages,
    };
  }
  if (project.status === "publishing") {
    return {
      title: "Publishing on CloudFront",
      detail: "Your files are uploaded. AWS is activating the new distribution across its edge network.",
      reassurance: "This is normally the longest step and can take several minutes. You can safely leave this page.",
      stages,
    };
  }
  if (project.status === "deployed") {
    return {
      title: "Deployment is live",
      detail: "The site and its static assets are available through CloudFront.",
      reassurance: null,
      stages,
    };
  }
  if (project.status === "failed") {
    return {
      title: "Deployment stopped",
      detail: "EzDeploy could not complete the current phase.",
      reassurance: "Open the build output below. The final message identifies what to fix before retrying.",
      stages,
    };
  }
  return {
    title: "Removing deployment",
    detail: "EzDeploy is disabling CloudFront and removing the published files.",
    reassurance: "CloudFront cleanup can take several minutes.",
    stages,
  };
}

export function formatElapsed(startedAt: string, now: number) {
  const elapsedSeconds = Math.max(
    0,
    Math.floor((now - new Date(startedAt).getTime()) / 1_000)
  );
  const hours = Math.floor(elapsedSeconds / 3_600);
  const minutes = Math.floor((elapsedSeconds % 3_600) / 60);
  const seconds = elapsedSeconds % 60;
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${seconds.toString().padStart(2, "0")}s`;
  return `${seconds}s`;
}

export function deploymentLogMessage(message: string) {
  return message.trim() === "Deployment is ready"
    ? "Build files uploaded; configuring CloudFront"
    : message;
}
