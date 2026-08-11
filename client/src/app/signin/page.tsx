"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Github, LoaderCircle } from "lucide-react";
import { signIn, useSession } from "@/lib/auth-client";
import Header from "../components/Header";
import Footer from "../components/Footer";

function safeRedirect(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

function SignInContent() {
  const params = useSearchParams();
  const router = useRouter();
  const redirectTo = safeRedirect(params.get("redirect"));
  const { data: session, isPending } = useSession();
  const [provider, setProvider] = useState<"github" | "google" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && session?.user) router.replace(redirectTo);
  }, [isPending, redirectTo, router, session?.user]);

  async function continueWith(selected: "github" | "google") {
    setProvider(selected);
    setError("");
    try {
      await signIn.social({ provider: selected, callbackURL: redirectTo });
    } catch {
      setError(`${selected === "github" ? "GitHub" : "Google"} sign-in could not be started. Try again.`);
      setProvider(null);
    }
  }

  return (
    <><Header /><main id="main-content" className="grid min-h-[72dvh] place-items-center px-5 py-16">
      <div className="w-full max-w-md">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#a83b20]">Your deployment workspace</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.045em]">Sign in to continue</h1>
        <p className="mt-3 text-sm leading-6 text-[#62685f]">Use GitHub to browse compatible public repositories. Google sign-in can deploy by pasting a repository URL.</p>

        <div className="mt-8 space-y-3">
          <button onClick={() => void continueWith("github")} disabled={Boolean(provider) || isPending} className="flex w-full items-center justify-center gap-3 rounded-[0.45rem] bg-[#1d211c] px-4 py-3.5 font-medium text-white hover:bg-[#343a32] disabled:opacity-50">
            {provider === "github" ? <LoaderCircle className="size-5 animate-spin" /> : <Github className="size-5" />}Continue with GitHub
          </button>
          <button onClick={() => void continueWith("google")} disabled={Boolean(provider) || isPending} className="flex w-full items-center justify-center gap-3 rounded-[0.45rem] border border-[#c9c5bb] bg-[#fbfaf6] px-4 py-3.5 font-medium hover:border-[#8e8b83] disabled:opacity-50">
            {provider === "google" ? <LoaderCircle className="size-5 animate-spin" /> : <GoogleMark />}Continue with Google
          </button>
        </div>
        {error && <p role="alert" className="mt-5 rounded-[0.4rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <p className="mt-6 text-xs leading-5 text-[#70766d]">By continuing, you agree to the <Link href="/terms" className="underline hover:text-[#1d211c]">terms</Link> and acknowledge the <Link href="/privacy" className="underline hover:text-[#1d211c]">privacy notice</Link>.</p>
      </div>
    </main><Footer /></>
  );
}

export default function SignInPage() {
  return <Suspense fallback={<div className="min-h-dvh animate-pulse bg-[#f4f1e9]" aria-label="Loading sign in" />}><SignInContent /></Suspense>;
}

function GoogleMark() {
  return <svg className="size-5" role="img" aria-label="Google" viewBox="0 0 24 24" fill="currentColor"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" /></svg>;
}
