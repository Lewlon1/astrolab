// GET /api/admin/leads/[id]: everything we hold on one lead, loaded when an admin opens it.
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { loadLeadDetails } from "@/lib/apply/leadDetails";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if (auth instanceof NextResponse) return auth;
  try {
    const details = await loadLeadDetails(auth.supabase, params.id);
    if (!details) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    return NextResponse.json(details, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("[admin/leads] details failed:", e instanceof Error ? e.message : "unexpected error");
    return NextResponse.json({ error: "Couldn't load this lead" }, { status: 500 });
  }
}
