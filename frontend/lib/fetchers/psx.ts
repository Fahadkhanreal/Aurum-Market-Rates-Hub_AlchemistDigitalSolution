import * as cheerio from "cheerio";
import { FETCHER_CONFIG, fetchWithTimeout } from "@/lib/fetchers/config";
import type { FetcherResult, RateInput } from "@/lib/fetchers/types";

export async function fetchPsxIndex(): Promise<FetcherResult> {
  // Primary: official PSX homepage highlights table (#curIndex, #cahnge, #percentchange)
  try {
    const res = await fetchWithTimeout(FETCHER_CONFIG.psx.primaryUrl);
    const html = await res.text();
    const $ = cheerio.load(html);

    const rawIndex = $("#curIndex").text().replace(/[^0-9.]/g, "");
    const value = Number.parseFloat(rawIndex);

    if (Number.isFinite(value) && value > 1000) {
      const rawChg = $("#cahnge").text().replace(/[^0-9.-]/g, "");
      const rawPct = $("#percentchange").text().replace(/[^0-9.-]/g, "");
      const chgVal = Number.parseFloat(rawChg);
      const chgPct = Number.parseFloat(rawPct);

      const rates: RateInput[] = [
        {
          category: "stocks",
          market_scope: "pakistan_open",
          symbol: "KSE100",
          name: "PSX KSE-100 Index",
          unit: "pts",
          price_pkr: value,
          source_name: "psx.com.pk",
          upstream_change_value: Number.isFinite(chgVal) ? chgVal : null,
          upstream_change_percent: Number.isFinite(chgPct) ? chgPct : null,
        },
      ];
      return { rates, usedFallback: false, message: null };
    }
    throw new Error("Could not parse #curIndex from psx.com.pk");
  } catch (primaryErr) {
    // Secondary: dps.psx.com.pk HTML fallback
    try {
      const res = await fetchWithTimeout(FETCHER_CONFIG.psx.primaryHtmlUrl);
      const html = await res.text();
      const $ = cheerio.load(html);
      const valText = $(".market-summary__index, [data-index='KSE100']")
        .first()
        .text()
        .replace(/[^0-9.]/g, "");
      const value = Number.parseFloat(valText);
      if (Number.isFinite(value) && value > 1000) {
        return {
          usedFallback: true,
          message: "Used dps.psx.com.pk HTML fallback",
          rates: [
            {
              category: "stocks",
              market_scope: "pakistan_open",
              symbol: "KSE100",
              name: "PSX KSE-100 Index",
              unit: "pts",
              price_pkr: value,
              source_name: "dps.psx.com.pk",
            },
          ],
        };
      }
    } catch {
      // fall through
    }
    throw primaryErr;
  }
}
