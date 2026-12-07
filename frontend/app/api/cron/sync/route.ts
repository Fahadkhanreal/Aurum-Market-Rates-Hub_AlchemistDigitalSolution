import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { CORS_HEADERS, corsOptionsResponse, jsonError } from "@/lib/api-headers";
import { getAuthenticatedAdmin } from "@/lib/auth/admin";
import { runSyncScope, type JobName, type SyncScope } from "@/lib/engine/runJob";
import { createServiceSupabase } from "@/lib/supabase/server";

const VALID_JOBS: JobName[] = [
  "intl-metals",
  "fx",
  "sarafa-gold",
  "fuel",
  "crypto",
  "psx",
];

export async function OPTIONS() {
  return corsOptionsResponse();
}

async function handleSync(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  const isCronAuthorized = Boolean(cronSecret && bearerToken === cronSecret);
  const admin = isCronAuthorized ? null : await getAuthenticatedAdmin();

  if (!isCronAuthorized && !admin) {
    return jsonError("Unauthorized: valid CRON_SECRET or admin session required", 401);
  }

  const supabase = createServiceSupabase();
  if (!supabase) {
    return jsonError("Supabase service role is not configured", 503);
  }

  const { searchParams } = new URL(req.url);
  const scopeParam = (searchParams.get("scope") ?? "all") as SyncScope;
  const scope: SyncScope =
    scopeParam === "fast" || scopeParam === "daily" ? scopeParam : "all";

  const feedParam = searchParams.get("feed") as JobName | null;
  const feed = feedParam && VALID_JOBS.includes(feedParam) ? feedParam : null;

  const results = await runSyncScope(supabase, scope, feed);

  revalidatePath("/");
  revalidatePath("/gold");

  if (admin) {
    await supabase.from("audit_log").insert({
      admin_email: admin.email,
      action: "Manual sync",
      details: feed
        ? `Triggered single feed: ${feed}`
        : `Triggered ${scope} sync`,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      scope: feed ? `feed:${feed}` : scope,
      ranAt: new Date().toISOString(),
      results,
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(req: Request) {
  return handleSync(req);
}

export async function GET(req: Request) {
  return handleSync(req);
}
