import { ValidationFormClient } from "@/components/admin/ValidationFormClient";
import { getValidationSettings } from "@/lib/engine/settings";
import { createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminValidationPage() {
  const supabase = createServiceSupabase();
  const settings = supabase
    ? await getValidationSettings(supabase)
    : {
        reject_invalid: true,
        block_spikes: true,
        compute_change: true,
        max_spike_percent: 30,
      };

  return <ValidationFormClient initial={settings} />;
}
