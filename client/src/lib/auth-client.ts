import { createAuthClient } from "better-auth/react";

// With no explicit base URL, Better Auth uses the current origin in the browser.
// This keeps previews, custom hosts, and production deployments on the same auth route.
export const authClient = createAuthClient();
export const { signIn, signOut, useSession } = authClient;
