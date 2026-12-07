import type { ValidationSettings } from "@/lib/engine/settings";
import type { RateInput } from "@/lib/fetchers/types";

export function isValidPositiveNumber(val: number | null | undefined): boolean {
  return typeof val === "number" && Number.isFinite(val) && val > 0;
}

export function validateRateInput(
  input: RateInput,
  previous: { price_usd: number | null; price_pkr: number | null } | null,
  settings: ValidationSettings
): { ok: boolean; reason?: string } {
  const primaryPrice =
    input.price_pkr != null ? input.price_pkr : input.price_usd;

  if (settings.reject_invalid) {
    if (!isValidPositiveNumber(primaryPrice)) {
      return {
        ok: false,
        reason: `Rejected invalid price (${primaryPrice}) for ${input.symbol}`,
      };
    }
    if (
      input.price_usd !== undefined &&
      input.price_usd !== null &&
      !isValidPositiveNumber(input.price_usd)
    ) {
      return {
        ok: false,
        reason: `Rejected invalid USD price (${input.price_usd}) for ${input.symbol}`,
      };
    }
  }

  if (settings.block_spikes && previous && primaryPrice != null) {
    const prevVal =
      input.price_pkr != null ? previous.price_pkr : previous.price_usd;
    if (prevVal != null && prevVal > 0) {
      const pctDiff = (Math.abs(primaryPrice - prevVal) / prevVal) * 100;
      if (pctDiff > settings.max_spike_percent) {
        return {
          ok: false,
          reason: `Spike guard blocked ${input.symbol}: ${pctDiff.toFixed(
            1
          )}% jump exceeds ${settings.max_spike_percent}% limit`,
        };
      }
    }
  }

  return { ok: true };
}
