import { NextRequest } from "next/server";
import { forwardToBackend } from "@/lib/server/backend";

export async function GET() {
  return forwardToBackend("/projects");
}

export async function POST(request: NextRequest) {
  return forwardToBackend("/projects", {
    method: "POST",
    body: await request.text(),
  });
}
