import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { db } from "@/db";
import { account } from "@/db/schema";
import {
  classifyRepositoryManifest,
  type RepositoryCompatibility,
} from "@/lib/repository-compatibility";

interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  clone_url: string;
  private: boolean;
  fork: boolean;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  owner: { login: string; avatar_url: string };
}

const githubHeaders = (accessToken?: string | null) => ({
  ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "EzDeploy",
});

async function readRepositoryFile(
  repo: GitHubRepository,
  path: string,
  accessToken?: string | null
) {
  const response = await fetch(
    `https://api.github.com/repos/${repo.full_name}/contents/${path}?ref=${encodeURIComponent(repo.default_branch)}`,
    {
      headers: githubHeaders(accessToken),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    }
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub file lookup returned ${response.status}`);
  const file = await response.json();
  if (typeof file.content !== "string") return null;
  return Buffer.from(file.content, "base64").toString("utf8");
}

async function inspectRepository(
  repo: GitHubRepository,
  accessToken?: string | null
): Promise<RepositoryCompatibility> {
  try {
    const packageFile = await readRepositoryFile(repo, "package.json", accessToken);
    if (!packageFile) return classifyRepositoryManifest(null);
    const packageJson = JSON.parse(packageFile);
    const dependencies = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };
    let nextConfig: string | null = null;
    if (dependencies.next) {
      for (const filename of [
        "next.config.ts",
        "next.config.mjs",
        "next.config.js",
        "next.config.cjs",
      ]) {
        nextConfig = await readRepositoryFile(repo, filename, accessToken);
        if (nextConfig) break;
      }
    }
    return classifyRepositoryManifest(packageJson, nextConfig);
  } catch {
    return {
      status: "configuration-required",
      label: "Inspection unavailable",
      framework: repo.language || "Unknown stack",
      message: "EzDeploy could not verify this repository. Try again or inspect its root package.json.",
      outputDirectory: null,
    };
  }
}

async function inspectWithConcurrency(
  repositories: GitHubRepository[],
  accessToken?: string | null,
  concurrency = 5
) {
  const results: Array<(GitHubRepository & { compatibility: RepositoryCompatibility }) | undefined> =
    new Array(repositories.length);
  let cursor = 0;
  async function worker() {
    while (cursor < repositories.length) {
      const index = cursor++;
      const repository = repositories[index];
      results[index] = {
        ...repository,
        compatibility: await inspectRepository(repository, accessToken),
      };
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, repositories.length) }, worker)
  );
  return results.filter(
    (repository): repository is GitHubRepository & { compatibility: RepositoryCompatibility } =>
      Boolean(repository)
  );
}

async function githubAccessToken(userId: string) {
  const [githubAccount] = await db
    .select({ accessToken: account.accessToken })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "github")))
    .limit(1);
  return githubAccount?.accessToken || null;
}

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const accessToken = await githubAccessToken(session.user.id);
    if (!accessToken) {
      return NextResponse.json(
        { error: "Connect GitHub to browse your repositories" },
        { status: 404 }
      );
    }

    const response = await fetch(
      "https://api.github.com/user/repos?visibility=public&affiliation=owner,collaborator&sort=pushed&per_page=50",
      {
        headers: githubHeaders(accessToken),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!response.ok) {
      return NextResponse.json(
        { error: "GitHub repositories could not be loaded" },
        { status: response.status === 401 ? 401 : 502 }
      );
    }

    const repositories = (await response.json()) as GitHubRepository[];
    const inspected = await inspectWithConcurrency(
      repositories.filter((repository) => !repository.private),
      accessToken
    );
    const payload = inspected
      .sort(
        (left, right) =>
          new Date(right.pushed_at).getTime() - new Date(left.pushed_at).getTime()
      )
      .map((repository) => ({
        id: repository.id,
        name: repository.name,
        full_name: repository.full_name,
        description: repository.description,
        html_url: repository.html_url,
        clone_url: repository.clone_url,
        private: false,
        fork: repository.fork,
        language: repository.language,
        stargazers_count: repository.stargazers_count,
        updated_at: repository.updated_at,
        pushed_at: repository.pushed_at,
        default_branch: repository.default_branch,
        owner: repository.owner,
        compatibility: repository.compatibility,
      }));

    return NextResponse.json(
      { repositories: payload },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("GitHub repository lookup failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      { error: "GitHub repositories could not be loaded" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const body = await request.json().catch(() => ({}));
    const match = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/.exec(
      typeof body.repositoryUrl === "string" ? body.repositoryUrl.trim() : ""
    );
    if (!match) {
      return NextResponse.json({ error: "Use a public GitHub repository URL" }, { status: 400 });
    }

    const accessToken = await githubAccessToken(session.user.id);
    const metadataResponse = await fetch(
      `https://api.github.com/repos/${match[1]}/${match[2]}`,
      {
        headers: githubHeaders(accessToken),
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      }
    );
    if (metadataResponse.status === 404) {
      return NextResponse.json({ error: "Public repository not found" }, { status: 404 });
    }
    if (!metadataResponse.ok) {
      return NextResponse.json({ error: "Repository could not be inspected" }, { status: 502 });
    }
    const repository = (await metadataResponse.json()) as GitHubRepository;
    if (repository.private) {
      return NextResponse.json({ error: "Private repositories are not supported" }, { status: 400 });
    }
    return NextResponse.json(
      { compatibility: await inspectRepository(repository, accessToken) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("GitHub compatibility check failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json({ error: "Repository could not be inspected" }, { status: 500 });
  }
}
