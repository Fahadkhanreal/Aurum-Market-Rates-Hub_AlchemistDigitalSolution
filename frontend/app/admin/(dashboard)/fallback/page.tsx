import { FallbackFormClient } from "@/components/admin/FallbackFormClient";
import { createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminFallbackPage() {
  const supabase = createServiceSupabase();

  const { data: rows } = supabase
    ? await supabase.from("fallback_rates").select("*")
    : { data: [] };

  const { data: sarafaLog } = supabase
    ? await supabase
        .from("scraper_logs")
        .select("status")
        .eq("job_name", "sarafa-gold")
        .order("ran_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };

  const map = new Map<string, { val: number; by: string | null; at: string | null }>();
  for (const r of rows ?? []) {
    map.set(r.key, {
      val: Number(r.value_pkr),
      by: r.updated_by ?? null,
      at: r.updated_at ?? null,
    });
  }

  const petrol = map.get("petrol_super");

  return (
    <FallbackFormClient
      initial={{
        petrol_super: map.get("petrol_super")?.val ?? 266.45,
        hsd: map.get("hsd")?.val ?? 272.15,
        kerosene: map.get("kerosene")?.val ?? 185.2,
        ldo: map.get("ldo")?.val ?? 168.9,
      }}
      lastEditedBy={petrol?.by ?? null}
      lastEditedAt={petrol?.at ?? null}
      sarafaFallbackActive={sarafaLog?.status === "fallback_used"}
    />
  );
}
