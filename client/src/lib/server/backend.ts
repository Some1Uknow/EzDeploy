import "server-only";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { serverEnv } from "./env";

export async function currentUserId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user?.id || null;
}

export async function forwardToBackend(
  path: string,
  init: RequestInit = {}
): Promise<NextResponse> {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json(
      { status: "error", message: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const response = await fetch(`${serverEnv.backendUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "x-ezdeploy-internal-key": serverEnv.internalApiKey,
        "x-ezdeploy-user-id": userId,
        ...init.headers,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const body = await response.text();
    return new NextResponse(body || null, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Backend request failed", {
      path,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      { status: "error", message: "The deployment service is unavailable" },
      { status: 502 }
    );
  }
}
