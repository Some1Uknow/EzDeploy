"use client";

import Link from "next/link";
import { BookOpen, GithubLogo, SignOut } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "@/lib/auth-client";
import Brand from "./Brand";

export default function AppHeader() {
  const { data: session } = useSession();
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setError("");
    setPending(true);
    try {
      await signOut({ fetchOptions: { onSuccess: () => router.push("/") } });
    } catch {
      setError("Sign out failed. Try again.");
      setPending(false);
    }
  }

  return (
    <header className="border-b border-[#e5e5e5] bg-white">
      <div className="page-shell flex h-16 items-center justify-between">
        <div className="flex items-center gap-4">
          <Brand href="/dashboard" />
          <span className="hidden h-5 w-px bg-[#e5e5e5] sm:block" aria-hidden />
          <span className="hidden text-sm text-[#737373] sm:block">Deployments</span>
        </div>
        <nav aria-label="Workspace navigation" className="flex items-center gap-1.5">
          <Link href="/documentation" title="Documentation" className="grid size-9 place-items-center rounded-md text-[#525252] hover:bg-[#f5f5f5] hover:text-black" aria-label="Documentation">
            <BookOpen size={18} />
          </Link>
          <a href="https://github.com/some1uknow/ezdeploy" title="GitHub source" target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-md text-[#525252] hover:bg-[#f5f5f5] hover:text-black" aria-label="GitHub source">
            <GithubLogo size={18} />
          </a>
          <span className="mx-2 hidden h-5 w-px bg-[#e5e5e5] sm:block" aria-hidden />
          <span className="hidden max-w-48 truncate text-xs text-[#737373] lg:block">{session?.user.email}</span>
          <button onClick={() => void handleSignOut()} title="Sign out" aria-label={pending ? "Signing out" : "Sign out"} disabled={pending} className="inline-flex h-9 items-center gap-2 rounded-md px-2.5 text-sm text-[#525252] hover:bg-[#f5f5f5] hover:text-black disabled:opacity-50">
            <SignOut size={17} />
            <span className="hidden sm:inline">{pending ? "Signing out" : "Sign out"}</span>
          </button>
        </nav>
      </div>
      {error && <p role="alert" className="border-t border-red-200 bg-red-50 px-5 py-2 text-center text-sm text-red-800">{error}</p>}
    </header>
  );
}
