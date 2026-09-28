import type { Metadata } from "next";

import { Dashboard } from "@/src/components/Dashboard";
import { loadDataset } from "@/src/lib/dashboard/load";

export const metadata: Metadata = {
  title: "Study dashboard",
  /* Participants never see this route, but keep it out of any index anyway. */
  robots: { index: false, follow: false },
};

/**
 * Researcher-facing. Reads ./responses on the server and hands the scored
 * dataset to the client component.
 *
 * Deliberately no `dynamic = "force-dynamic"`: that directive is incompatible
 * with the STATIC_EXPORT build. Under `next dev` — which is how the study is
 * actually run — server components re-execute on every request, so the
 * dashboard is live as sessions land. A production `next build` snapshots it
 * at build time instead.
 */
export default async function DashboardPage() {
  const data = await loadDataset();
  return <Dashboard data={data} />;
}
