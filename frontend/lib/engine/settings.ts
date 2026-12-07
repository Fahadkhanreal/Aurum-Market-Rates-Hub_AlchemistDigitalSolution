import type { SupabaseClient } from "@supabase/supabase-js";

export interface ValidationSettings {
  reject_invalid: boolean;
  block_spikes: boolean;
  compute_change: boolean;
  max_spike_percent: number;
}

const DEFAULT_SETTINGS: ValidationSettings = {
  reject_invalid: true,
  block_spikes: true,
  compute_change: true,
  max_spike_percent: 30,
};

export async function getValidationSettings(
  supabase: SupabaseClient
): Promise<ValidationSettings> {
  const { data } = await supabase.from("app_settings").select("key, value");
  if (!data) return DEFAULT_SETTINGS;

  const map = new Map<string, unknown>();
  for (const row of data) {
    map.set(row.key, row.value);
  }

  return {
    reject_invalid:
      typeof map.get("reject_invalid") === "boolean"
        ? (map.get("reject_invalid") as boolean)
        : DEFAULT_SETTINGS.reject_invalid,
    block_spikes:
      typeof map.get("block_spikes") === "boolean"
        ? (map.get("block_spikes") as boolean)
        : DEFAULT_SETTINGS.block_spikes,
    compute_change:
      typeof map.get("compute_change") === "boolean"
        ? (map.get("compute_change") as boolean)
        : DEFAULT_SETTINGS.compute_change,
    max_spike_percent:
      typeof map.get("max_spike_percent") === "number" &&
      Number.isFinite(map.get("max_spike_percent"))
        ? (map.get("max_spike_percent") as number)
        : DEFAULT_SETTINGS.max_spike_percent,
  };
}
