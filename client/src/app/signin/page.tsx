"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, GithubLogo, SpinnerGap } from "@phosphor-icons/react";
import { signIn, useSession } from "@/lib/auth-client";
import Brand from "../components/Brand";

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
    <main id="main-content" className="grid min-h-dvh bg-white lg:grid-cols-[1fr_1fr]">
      <section className="flex min-h-dvh flex-col px-6 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between"><Brand /><Link href="/" className="inline-flex items-center gap-2 text-sm text-[#666] hover:text-black"><ArrowLeft size={15} />Back</Link></div>
        <div className="my-auto w-full max-w-sm self-center py-16">
        <p className="eyebrow">Deployment workspace</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em]">Sign in to EzDeploy</h1>
        <p className="mt-3 text-sm leading-6 text-[#666]">Use GitHub to browse compatible repositories. Use Google if you prefer to paste a public repository URL.</p>

        <div className="mt-8 space-y-3">
          <button onClick={() => void continueWith("github")} disabled={Boolean(provider) || isPending} className="button-primary w-full py-3">
            {provider === "github" ? <SpinnerGap size={19} className="animate-spin" /> : <GithubLogo size={19} weight="fill" />}Continue with GitHub
          </button>
          <button onClick={() => void continueWith("google")} disabled={Boolean(provider) || isPending} className="button-secondary w-full py-3">
            {provider === "google" ? <SpinnerGap size={19} className="animate-spin" /> : <GoogleMark />}Continue with Google
          </button>
        </div>
        {error && <p role="alert" className="mt-5 rounded-[0.4rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <p className="mt-6 text-xs leading-5 text-[#737373]">By continuing, you agree to the <Link href="/terms" className="underline hover:text-black">terms</Link> and acknowledge the <Link href="/privacy" className="underline hover:text-black">privacy notice</Link>.</p>
        </div>
      </section>
      <aside className="hairline-grid hidden border-l border-[#e5e5e5] bg-[#fafafa] p-14 lg:flex lg:flex-col lg:justify-center" aria-label="EzDeploy workflow">
        <div className="mx-auto w-full max-w-lg overflow-hidden rounded-xl border border-[#d4d4d4] bg-white shadow-[0_24px_70px_rgba(0,0,0,.07)]">
          <div className="border-b border-[#e5e5e5] px-5 py-4 text-xs font-medium">What happens next</div>
          {[["01","Choose a repository","EzDeploy checks the build contract before starting."],["02","Follow the build","Queue, build, upload, and edge publication stay visible."],["03","Open the URL","The site is marked live only after CloudFront is ready."]].map(([number,title,body]) => <div key={number} className="grid grid-cols-[40px_1fr] gap-4 border-b border-[#e5e5e5] px-5 py-6 last:border-0"><span className="font-mono text-xs text-[#737373]">{number}</span><div><p className="text-sm font-medium">{title}</p><p className="mt-1 text-xs leading-5 text-[#737373]">{body}</p></div></div>)}
        </div>
      </aside>
    </main>
  );
}

export default function SignInPage() {
  return <Suspense fallback={<div className="min-h-dvh animate-pulse bg-[#fafafa]" aria-label="Loading sign in" />}><SignInContent /></Suspense>;
}

function GoogleMark() {
  return <svg className="size-5" role="img" aria-label="Google" viewBox="0 0 24 24" fill="currentColor"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" /></svg>;
}
