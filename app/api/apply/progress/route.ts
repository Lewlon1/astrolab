// POST /api/apply/progress: the answers given so far, saved as the visitor moves through the
// /apply form, so they aren't lost when someone stops or says "Not right now". Only used after
// the email and consent step. Doesn't mark the application as submitted.
// Never logs the body, email or answers.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { saveProgress } from "@/lib/apply/events";
import { progressLimiter } from "@/lib/apply/rateLimit";
import { validateProgress } from "@/lib/apply/validate";
import { clientIp } from "@/lib/lab/rateLimit";
import { readJson } from "@/lib/lab/routeHelpers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!progressLimiter.allow(clientIp(request.headers))) return NextResponse.json({ ok: false }, { status: 429 });
  const input = validateProgress(await readJson(request));
  if (!input) return NextResponse.json({ ok: false }, { status: 400 });
  await saveProgress(createAdminClient(), input.leadId, input.email, input.answers);
  // Same reply whether or not the lead matched, so it says nothing about who is in the database.
  return NextResponse.json({ ok: true });
}
