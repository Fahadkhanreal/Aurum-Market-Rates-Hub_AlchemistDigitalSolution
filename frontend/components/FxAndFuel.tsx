"use client";

import { ChangeIndicator } from "@/components/ChangeIndicator";
import { formatNumber } from "@/lib/format";
import type { LatestRate } from "@/lib/types";

interface FxAndFuelProps {
  currencyRates: LatestRate[];
  fuelRates: LatestRate[];
  loading: boolean;
}

const FX_CODES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "SAR", name: "Saudi Riyal" },
  { code: "AED", name: "UAE Dirham" },
];

const FUEL_ITEMS = [
  {
    symbol: "PETROL_SUPER",
    name: "Petrol (Super)",
    note: "Cars & bikes · per litre",
  },
  {
    symbol: "HSD",
    name: "High-Speed Diesel",
    note: "Heavy transport & generators · per litre",
  },
  {
    symbol: "KEROSENE",
    name: "Kerosene",
    note: "Domestic & heating · per litre",
  },
  {
    symbol: "LDO",
    name: "Light Diesel Oil",
    note: "Agriculture & industry · per litre",
  },
];

export function FxAndFuel({ currencyRates, fuelRates, loading }: FxAndFuelProps) {
  const fxRows = FX_CODES.map((c) => {
    const interbank = currencyRates.find(
      (r) => r.symbol === c.code && r.market_scope === "pakistan_interbank"
    );
    const open = currencyRates.find(
      (r) => r.symbol === c.code && r.market_scope === "pakistan_open"
    );
    return {
      code: c.code,
      name: c.name,
      interbank: interbank?.price_pkr ?? null,
      buy: open?.buy_price ?? null,
      sell: open?.sell_price ?? null,
      change: interbank?.change_percent ?? open?.change_percent ?? null,
    };
  });

  const fuelRows = FUEL_ITEMS.map((f) => {
    const rate = fuelRates.find((r) => r.symbol === f.symbol);
    return {
      ...f,
      price: rate?.price_pkr ?? null,
      changeValue: rate?.change_value ?? null,
      changePercent: rate?.change_percent ?? null,
    };
  });

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-12">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Currency Card */}
        <div
          id="fx"
          className="scroll-mt-24 aurum-card rounded-[24px] p-6 md:p-8 lg:col-span-7"
        >
          <div className="inline-flex items-center gap-2.5">
            <span
              className="h-[2px] w-5 rounded-full"
              style={{ backgroundColor: "var(--gd)" }}
              aria-hidden="true"
            />
            <p
              style={{ color: "var(--gd)" }}
              className="text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em]"
            >
              FOREIGN EXCHANGE · IN PKR
            </p>
          </div>
          <h2 className="mt-2 font-display text-[28px] md:text-[34px] font-bold tracking-[-0.015em]">
            Interbank & Open Market
          </h2>
          <p style={{ color: "var(--mu)" }} className="mt-1.5 text-[13px]">
            Compare official bank (Interbank) vs. local exchange (Open Market) rates.
          </p>

          {/* Desktop table */}
          <div className="mt-6 hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  style={{ color: "var(--mu)", borderColor: "var(--border)" }}
                  className="border-b text-[11px] font-medium uppercase tracking-[0.1em]"
                >
                  <th className="pb-3 pr-3">CURRENCY</th>
                  <th className="pb-3 px-2.5 text-right">BANK (INTERBANK)</th>
                  <th className="pb-3 px-2.5 text-right">DEALER BUY</th>
                  <th className="pb-3 px-2.5 text-right">DEALER SELL</th>
                  <th className="pb-3 pl-2.5 text-right">24H</th>
                </tr>
              </thead>
              <tbody style={{ borderColor: "var(--border)" }} className="divide-y">
                {fxRows.map((row) => (
                  <tr key={row.code} style={{ borderColor: "var(--border)" }}>
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <span
                          style={{
                            background: "var(--gold-tint)",
                            color: "var(--gd)",
                          }}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                        >
                          {row.code}
                        </span>
                        <span className="text-[14px] font-medium">{row.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-2.5 text-right text-[14px] font-semibold tabular-nums whitespace-nowrap">
                      {loading ? "..." : `PKR ${formatNumber(row.interbank, 2)}`}
                    </td>
                    <td className="py-3.5 px-2.5 text-right text-[14px] tabular-nums whitespace-nowrap">
                      {loading ? "..." : `PKR ${formatNumber(row.buy, 2)}`}
                    </td>
                    <td className="py-3.5 px-2.5 text-right text-[14px] tabular-nums whitespace-nowrap">
                      {loading ? "..." : `PKR ${formatNumber(row.sell, 2)}`}
                    </td>
                    <td className="py-3.5 pl-2.5 text-right">
                      <ChangeIndicator change={row.change} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile list card */}
          <div
            style={{ borderColor: "var(--border)" }}
            className="mt-5 md:hidden divide-y"
          >
            {fxRows.map((row) => (
              <div
                key={row.code}
                style={{ borderColor: "var(--border)" }}
                className="flex items-center justify-between py-3.5 gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    style={{
                      background: "var(--gold-tint)",
                      color: "var(--gd)",
                    }}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  >
                    {row.code}
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold tabular-nums">
                      {loading ? "..." : `PKR ${formatNumber(row.interbank, 2)}`}
                    </div>
                    <div
                      style={{ color: "var(--mu)" }}
                      className="text-[12px] tabular-nums"
                    >
                      Buy {formatNumber(row.buy, 2)} · Sell {formatNumber(row.sell, 2)}
                    </div>
                  </div>
                </div>
                <ChangeIndicator change={row.change} />
              </div>
            ))}
          </div>
        </div>

        {/* Fuel Card */}
        <div
          id="fuel"
          className="scroll-mt-24 aurum-card rounded-[24px] p-6 md:p-8 lg:col-span-5"
        >
          <div className="inline-flex items-center gap-2.5">
            <span
              className="h-[2px] w-5 rounded-full"
              style={{ backgroundColor: "var(--gd)" }}
              aria-hidden="true"
            />
            <p
              style={{ color: "var(--gd)" }}
              className="text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em]"
            >
              PETROLEUM · PAKISTAN
            </p>
          </div>
          <h2 className="mt-2 font-display text-[28px] md:text-[34px] font-bold tracking-[-0.015em]">
            Fuel prices
          </h2>
          <p style={{ color: "var(--mu)" }} className="mt-1.5 text-[13px]">
            Official PSO / OGRA retail rates per litre.
          </p>

          {/* Desktop list */}
          <div
            style={{ borderColor: "var(--border)" }}
            className="mt-6 hidden md:block divide-y"
          >
            {fuelRows.map((item) => (
              <div
                key={item.symbol}
                style={{ borderColor: "var(--border)" }}
                className="flex items-center justify-between py-4 gap-3"
              >
                <div>
                  <div className="text-[15px] font-medium">{item.name}</div>
                  <div style={{ color: "var(--mu)" }} className="text-[12px]">
                    {item.note}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-display text-[22px] font-semibold leading-tight tabular-nums">
                    {loading ? "..." : `PKR ${formatNumber(item.price, 2)}`}
                  </div>
                  <ChangeIndicator change={item.changePercent} />
                </div>
              </div>
            ))}
          </div>

          {/* Mobile 2-column grid */}
          <div className="mt-5 grid grid-cols-2 gap-3 md:hidden">
            {fuelRows.map((item) => (
              <div
                key={item.symbol}
                style={{
                  background: "var(--tint-subtle)",
                  borderColor: "var(--border)",
                }}
                className="rounded-[16px] border p-3.5"
              >
                <div className="text-[13px] font-medium">{item.name}</div>
                <div style={{ color: "var(--mu)" }} className="text-[11px] mt-0.5">
                  {item.note}
                </div>
                <div className="mt-2 font-display text-[20px] font-semibold tabular-nums">
                  {loading ? "..." : `PKR ${formatNumber(item.price, 2)}`}
                </div>
                <div className="mt-1">
                  <ChangeIndicator change={item.changePercent} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
