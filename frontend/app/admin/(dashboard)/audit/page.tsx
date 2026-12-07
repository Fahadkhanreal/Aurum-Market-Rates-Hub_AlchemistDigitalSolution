import { DEMO_AUDIT } from "@/lib/demo-data";
import { formatPKTDateTime } from "@/lib/format";
import { createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const supabase = createServiceSupabase();
  const { data: rawRows } = supabase
    ? await supabase
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: null };

  const rows = rawRows && rawRows.length > 0 ? rawRows : !supabase ? DEMO_AUDIT : [];

  return (
    <div className="aurum-card rounded-[24px] p-6 md:p-7">
      <h2 className="font-display text-[22px] md:text-[26px] font-bold">
        Recent admin activity
      </h2>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr
              style={{ color: "var(--mu)", borderColor: "var(--border)" }}
              className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
            >
              <th className="pb-3 pr-3">ADMIN</th>
              <th className="pb-3 px-3">ACTION</th>
              <th className="pb-3 px-3">DETAILS</th>
              <th className="pb-3 pl-3">WHEN</th>
            </tr>
          </thead>
          <tbody style={{ borderColor: "var(--border)" }} className="divide-y">
            {(rows ?? []).length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{ color: "var(--mu)" }}
                  className="py-8 text-center text-[14px]"
                >
                  No admin actions recorded yet.
                </td>
              </tr>
            ) : (
              (rows ?? []).map((row) => (
                <tr key={row.id} style={{ borderColor: "var(--border)" }}>
                  <td className="py-3.5 pr-3 text-[13px] font-medium">
                    {row.admin_email}
                  </td>
                  <td className="py-3.5 px-3 text-[13px] font-semibold">
                    {row.action}
                  </td>
                  <td
                    style={{ color: "var(--mu)" }}
                    className="py-3.5 px-3 text-[13px]"
                  >
                    {row.details ?? "—"}
                  </td>
                  <td
                    style={{ color: "var(--mu)" }}
                    className="py-3.5 pl-3 text-[12px] tabular-nums whitespace-nowrap"
                  >
                    {formatPKTDateTime(row.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
