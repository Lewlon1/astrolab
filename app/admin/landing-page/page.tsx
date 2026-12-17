// Admin: what ad visitors do on /apply, from arriving to how the visit ended.
import { createClient } from "@/lib/supabase/server";
import { getAdminUser } from "@/lib/auth/admin";
import AdminPageHeader from "@/components/admin/ui/AdminPageHeader";
import JourneyDashboard, { readFilters } from "@/components/admin/landing-page/JourneyDashboard";
import { loadJourneys } from "@/lib/apply/journeyData";

export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;
const RANGE_MS = { "24h": DAY, "7d": 7 * DAY, "30d": 30 * DAY } as const;

export default async function LandingPageAdmin({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const supabase = await createClient();
  const { isAdmin } = await getAdminUser(supabase);
  if (!isAdmin) return null;

  const filters = readFilters(searchParams);
  let data: Awaited<ReturnType<typeof loadJourneys>> | null = null;
  try {
    data = await loadJourneys(supabase, new Date(Date.now() - RANGE_MS[filters.range]).toISOString());
  } catch (e) {
    console.error("[admin] landing page journeys:", e instanceof Error ? e.message : "unexpected error");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Landing page" description="What visitors from the ads look at, how long they stay, and how each visit ends" />
      {data ? (
        <JourneyDashboard journeys={data.journeys} capped={data.capped} filters={filters} />
      ) : (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          The visits couldn&apos;t be loaded. Reload the page to try again.
        </p>
      )}
    </div>
  );
}
