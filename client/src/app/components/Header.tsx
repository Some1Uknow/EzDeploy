"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GithubLogo, List, X } from "@phosphor-icons/react";
import { useSession } from "@/lib/auth-client";
import Brand from "./Brand";

const links = [
  { href: "/#product", label: "Product" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/documentation", label: "Docs" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = useSession();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e5e5] bg-white/90 backdrop-blur-xl">
      <nav aria-label="Main navigation" className="page-shell grid h-16 grid-cols-[1fr_auto_1fr] items-center">
        <div className="justify-self-start"><Brand /></div>

        <div className="hidden items-center gap-7 justify-self-center md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="text-sm text-[#525252] hover:text-black"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-4 justify-self-end md:flex">
          <a
            href="https://github.com/some1uknow/ezdeploy"
            target="_blank"
            rel="noreferrer"
            className="grid size-9 place-items-center rounded-md text-[#525252] hover:bg-[#f5f5f5] hover:text-black"
            aria-label="EzDeploy on GitHub"
          >
            <GithubLogo size={19} weight="regular" />
          </a>
          {!isPending && session?.user ? (
            <Link href="/dashboard" className="button-primary">Dashboard</Link>
          ) : !isPending ? (
            <>
              <Link href="/signin" className="text-sm text-[#525252] hover:text-black">Sign in</Link>
              <Link href="/signin?redirect=/dashboard" className="button-primary">Deploy</Link>
            </>
          ) : (
            <span className="h-10 w-28 animate-pulse rounded-md bg-[#f0f0f0]" aria-label="Loading account" />
          )}
        </div>

        <button
          className="col-start-3 grid size-10 place-items-center justify-self-end rounded-md border border-[#e5e5e5] md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={20} /> : <List size={20} />}
        </button>
      </nav>

      {open && (
        <div id="mobile-navigation" className="border-t border-[#e5e5e5] bg-white px-5 py-4 md:hidden">
          <div className="mx-auto grid max-w-[1200px] gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-sm hover:bg-[#f5f5f5]">{link.label}</Link>
            ))}
            <a href="https://github.com/some1uknow/ezdeploy" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-md px-3 py-3 text-sm hover:bg-[#f5f5f5]"><GithubLogo size={18} />GitHub</a>
            <Link href={session?.user ? "/dashboard" : "/signin?redirect=/dashboard"} onClick={() => setOpen(false)} className="button-primary mt-2 w-full">
              {session?.user ? "Open dashboard" : "Deploy a project"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
