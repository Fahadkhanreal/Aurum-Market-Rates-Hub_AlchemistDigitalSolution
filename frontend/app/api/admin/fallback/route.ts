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
  const rates = body?.rates as Record<string, number> | undefined;
  if (!rates) {
    return NextResponse.json({ error: "Missing rates payload" }, { status: 400 });
  }

  const keys = ["petrol_super", "hsd", "kerosene", "ldo"];
  const now = new Date().toISOString();

  for (const key of keys) {
    const val = Number(rates[key]);
    if (!Number.isFinite(val) || val <= 0) {
      return NextResponse.json(
        { error: `Invalid positive number for ${key}` },
        { status: 400 }
      );
    }
    await supabase.from("fallback_rates").upsert(
      {
        key,
        value_pkr: val,
        updated_at: now,
        updated_by: admin.email,
      },
      { onConflict: "key" }
    );
  }

  await supabase.from("audit_log").insert({
    admin_email: admin.email,
    action: "Updated fallback rates",
    details: `Petrol ${rates.petrol_super}, HSD ${rates.hsd}, Kerosene ${rates.kerosene}, LDO ${rates.ldo}`,
  });

  return NextResponse.json({ ok: true, updatedAt: now, updatedBy: admin.email });
}
