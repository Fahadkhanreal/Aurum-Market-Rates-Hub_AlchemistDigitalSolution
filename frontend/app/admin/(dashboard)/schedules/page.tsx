import { formatPKTDateTime } from "@/lib/format";
import { createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSchedulesPage() {
  const supabase = createServiceSupabase();
  const { data: logs } = supabase
    ? await supabase
        .from("scraper_logs")
        .select("job_name, ran_at")
        .order("ran_at", { ascending: false })
        .limit(50)
    : { data: [] };

  const lastFast = logs?.find((l) =>
    ["intl-metals", "fx", "crypto", "psx"].includes(l.job_name)
  )?.ran_at;
  const lastDaily = logs?.find((l) =>
    ["sarafa-gold", "fuel"].includes(l.job_name)
  )?.ran_at;
  const lastAny = logs?.[0]?.ran_at;

  const jobs = [
    {
      name: "Fast assets",
      desc: "Crypto, FX, Intl gold, PSX",
      schedule: "Every 15 min",
      next: "Every :00, :15, :30, :45",
      last: lastFast ? formatPKTDateTime(lastFast) : "Never",
    },
    {
      name: "Local rates",
      desc: "Sarafa gold and fuel",
      schedule: "Daily 09:00 PKT",
      next: "09:00 PKT (04:00 UTC)",
      last: lastDaily ? formatPKTDateTime(lastDaily) : "Never",
    },
    {
      name: "Manual refresh",
      desc: "Protected endpoint",
      schedule: "On demand",
      next: "Triggered by admin or CI",
      last: lastAny ? formatPKTDateTime(lastAny) : "Never",
    },
  ];

  return (
    <div className="aurum-card rounded-[24px] p-6 md:p-8 max-w-[820px]">
      <h2 className="font-display text-[22px] md:text-[26px] font-bold">
        Automated sync schedules
      </h2>

      <div
        style={{ borderColor: "var(--border)" }}
        className="mt-6 divide-y"
      >
        {jobs.map((job) => (
          <div
            key={job.name}
            style={{ borderColor: "var(--border)" }}
            className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <div>
              <div className="text-[14px] font-medium">
                {job.name}{" "}
                <span style={{ color: "var(--mu)" }} className="font-normal">
                  ({job.desc})
                </span>
              </div>
              <div style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
                Last run: {job.last} · Next: {job.next}
              </div>
            </div>
            <span
              style={{ color: "var(--gd)" }}
              className="text-[14px] font-semibold shrink-0"
            >
              {job.schedule}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          backgroundColor: "#0A0C10",
          borderColor: "var(--border)",
          color: "#E2B857",
        }}
        className="mt-6 rounded-[14px] border p-4 font-mono-code text-[13px] overflow-x-auto"
      >
        POST /api/cron/sync · Authorization: Bearer ••••••••
      </div>
    </div>
  );
}
