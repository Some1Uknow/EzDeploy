"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";

const links = [
  { href: "/#features", label: "Product" },
  { href: "/documentation", label: "How it works" },
  { href: "https://github.com/some1uknow/ezdeploy", label: "Source", external: true },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    setSignOutError("");
    try {
      await signOut({ fetchOptions: { onSuccess: () => router.push("/") } });
    } catch {
      setSignOutError("Sign out failed. Try again.");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9d6cd]/80 bg-[#f4f1e9]/95 backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-[-0.03em]">
          <span aria-hidden className="grid size-7 place-items-center rounded-[0.35rem] bg-[#1d211c] text-xs text-white">EZ</span>
          EzDeploy
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              aria-current={!link.external && pathname === link.href ? "page" : undefined}
              className="text-sm text-[#62685f] hover:text-[#1d211c]"
            >
              {link.label}
            </Link>
          ))}
          {!isPending && session?.user ? (
            <>
              <Link href="/dashboard" className="text-sm font-medium text-[#1d211c] underline decoration-[#d4512f] decoration-2">Dashboard</Link>
              <button onClick={handleSignOut} className="text-sm text-[#62685f] hover:text-[#1d211c]">Sign out</button>
            </>
          ) : !isPending ? (
            <Link href="/signin" className="rounded-[0.4rem] bg-[#1d211c] px-4 py-2 text-sm font-medium text-white hover:bg-[#343a32] active:translate-y-px">Sign in</Link>
          ) : (
            <span className="h-9 w-20 animate-pulse rounded-[0.4rem] bg-[#dedbd2]" aria-label="Loading account" />
          )}
        </div>

        <button
          className="grid size-10 place-items-center rounded-[0.4rem] border border-[#d9d6cd] md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-navigation" className="border-t border-[#d9d6cd] bg-[#f4f1e9] px-5 py-5 md:hidden">
          <div className="mx-auto grid max-w-6xl gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-[0.35rem] px-3 py-3 text-sm hover:bg-[#eae6dc]">{link.label}</Link>
            ))}
            <Link href={session?.user ? "/dashboard" : "/signin"} onClick={() => setOpen(false)} className="mt-2 rounded-[0.4rem] bg-[#1d211c] px-4 py-3 text-center text-sm font-medium text-white">
              {session?.user ? "Open dashboard" : "Sign in"}
            </Link>
            {session?.user && <button onClick={handleSignOut} className="px-3 py-3 text-left text-sm text-[#62685f]">Sign out</button>}
          </div>
        </div>
      )}
      {signOutError && <p role="alert" className="border-t border-red-200 bg-red-50 px-5 py-2 text-center text-sm text-red-800">{signOutError}</p>}
    </header>
  );
}
