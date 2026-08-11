import { forwardToBackend } from "@/lib/server/backend";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forwardToBackend(`/projects/${encodeURIComponent(id)}`);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forwardToBackend(`/projects/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
