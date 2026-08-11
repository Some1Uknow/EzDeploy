"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "@phosphor-icons/react";
import { useSession } from "@/lib/auth-client";
import AppHeader from "../components/AppHeader";
import DeployForm from "../components/DeployForm";
import DeploymentsDashboard from "../components/DeploymentsDashboard";

export default function DashboardPage() {
  const [showDeployForm, setShowDeployForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { data: session, isPending } = useSession();
  const router = useRouter();

  if (isPending) {
    return <div className="min-h-dvh bg-white"><AppHeader /><main id="main-content" className="page-shell py-10 lg:py-14"><div className="h-9 w-48 animate-pulse rounded bg-[#f0f0f0]" /><div className="mt-10 space-y-3">{[1,2,3].map((item) => <div key={item} className="h-28 animate-pulse rounded-lg border border-[#e5e5e5] bg-[#fafafa]" />)}</div></main></div>;
  }
  if (!session?.user) {
    router.replace("/signin?redirect=/dashboard");
    return null;
  }

  return (
    <div className="min-h-dvh bg-white">
      <AppHeader />
      <main id="main-content" className="page-shell py-10 lg:py-14">
        <div className="flex flex-col gap-6 border-b border-[#e5e5e5] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Deployments</h1>
            <p className="mt-2 text-sm text-[#666]">Build state, output, and published URLs.</p>
          </div>
          <button onClick={() => setShowDeployForm((value) => !value)} className={showDeployForm ? "button-secondary" : "button-primary"}>
            {showDeployForm ? <X size={16} /> : <Plus size={16} weight="bold" />}
            {showDeployForm ? "Close" : "New deployment"}
          </button>
        </div>

        {showDeployForm && (
          <section aria-labelledby="new-deployment-title" className="border-b border-[#e5e5e5] py-10">
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,.55fr)_minmax(0,1.45fr)]">
              <div className="min-w-0"><p className="eyebrow">New project</p><h2 id="new-deployment-title" className="mt-3 text-2xl font-semibold tracking-[-0.035em]">Create a deployment</h2><p className="mt-3 max-w-sm text-sm leading-6 text-[#666]">Choose a public GitHub repository with a supported static build output.</p></div>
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

        <section aria-labelledby="recent-deployments" className="py-9">
          <div className="mb-5 flex items-center justify-between"><h2 id="recent-deployments" className="text-sm font-medium">Recent deployments</h2><span className="text-xs text-[#737373]">Newest first</span></div>
          <DeploymentsDashboard key={refreshKey} onNewDeployment={() => setShowDeployForm(true)} />
        </section>
      </main>
    </div>
  );
}
