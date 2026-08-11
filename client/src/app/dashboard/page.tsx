"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import Header from "../components/Header";
import DeployForm from "../components/DeployForm";
import DeploymentsDashboard from "../components/DeploymentsDashboard";

export default function DashboardPage() {
  const [showDeployForm, setShowDeployForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { data: session, isPending } = useSession();
  const router = useRouter();

  if (isPending) {
    return <div className="min-h-dvh bg-[#f4f1e9]"><Header /><main id="main-content" className="mx-auto max-w-6xl px-5 py-12 lg:px-8"><div className="h-10 w-56 animate-pulse rounded bg-[#dedbd2]" /><div className="mt-10 space-y-3">{[1,2,3].map((item) => <div key={item} className="h-28 animate-pulse rounded-[0.6rem] bg-[#e8e4da]" />)}</div></main></div>;
  }
  if (!session?.user) {
    router.replace("/signin?redirect=/dashboard");
    return null;
  }

  return (
    <div className="min-h-dvh bg-[#f4f1e9]">
      <Header />
      <main id="main-content" className="mx-auto max-w-6xl px-5 py-10 lg:px-8 lg:py-14">
        <div className="flex flex-col gap-6 border-b border-[#d9d6cd] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#a83b20]">{session.user.email}</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em]">Deployments</h1>
            <p className="mt-2 text-[#62685f]">Build status, output, and published URLs in one place.</p>
          </div>
          <button onClick={() => setShowDeployForm((value) => !value)} className="inline-flex items-center justify-center gap-2 rounded-[0.45rem] bg-[#d4512f] px-5 py-3 font-medium text-white hover:bg-[#a83b20] active:translate-y-px">
            {showDeployForm ? <X className="size-4" /> : <Plus className="size-4" />}
            {showDeployForm ? "Close form" : "New deployment"}
          </button>
        </div>

        {showDeployForm && (
          <section aria-labelledby="new-deployment-title" className="border-b border-[#d9d6cd] py-10">
            <div className="grid gap-8 lg:grid-cols-[.55fr_1.45fr]">
              <div><h2 id="new-deployment-title" className="text-2xl font-semibold tracking-[-0.03em]">Create a deployment</h2><p className="mt-3 text-sm leading-6 text-[#62685f]">Public GitHub repositories only. The project must build to a static output directory.</p></div>
              <DeployForm
                onDeploymentStart={() => {
                  setShowDeployForm(false);
                  setRefreshKey((value) => value + 1);
                }}
                onClose={() => setShowDeployForm(false)}
              />
            </div>
          </section>
        )}

        <section aria-labelledby="recent-deployments" className="py-10">
          <h2 id="recent-deployments" className="mb-5 text-sm font-semibold">Recent deployments</h2>
          <DeploymentsDashboard key={refreshKey} onNewDeployment={() => setShowDeployForm(true)} />
        </section>
      </main>
    </div>
  );
}
