import { LogsTableClient } from "@/components/admin/LogsTableClient";
import { DEMO_LOGS } from "@/lib/demo-data";
import { createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const supabase = createServiceSupabase();
  const { data } = supabase
    ? await supabase
        .from("scraper_logs")
        .select("*")
        .order("ran_at", { ascending: false })
        .limit(250)
    : { data: null };

  return <LogsTableClient logs={data && data.length > 0 ? data : DEMO_LOGS} />;
}
