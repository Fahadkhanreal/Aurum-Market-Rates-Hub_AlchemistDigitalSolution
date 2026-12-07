import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth/admin";
import { createServiceSupabase } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const maxSpike = Number(body.max_spike_percent);
  if (!Number.isFinite(maxSpike) || maxSpike < 1 || maxSpike > 100) {
    return NextResponse.json(
      { error: "Max single-run spike (%) must be between 1 and 100" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const entries = [
    { key: "reject_invalid", value: Boolean(body.reject_invalid) },
    { key: "block_spikes", value: Boolean(body.block_spikes) },
    { key: "compute_change", value: Boolean(body.compute_change) },
    { key: "max_spike_percent", value: maxSpike },
  ];

  for (const entry of entries) {
    await supabase
      .from("app_settings")
      .upsert(
        { key: entry.key, value: entry.value, updated_at: now },
        { onConflict: "key" }
      );
  }

  await supabase.from("audit_log").insert({
    admin_email: admin.email,
    action: "Changed validation",
    details: `reject_invalid=${Boolean(body.reject_invalid)}, block_spikes=${Boolean(
      body.block_spikes
    )}, compute_change=${Boolean(body.compute_change)}, max_spike=${maxSpike}%`,
  });

  return NextResponse.json({ ok: true, updatedAt: now });
}
