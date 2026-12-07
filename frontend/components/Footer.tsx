import Link from "next/link";
import { Logo } from "@/components/Logo";

interface FooterProps {
  onOpenHealth?: () => void;
}

export function Footer({ onOpenHealth }: FooterProps) {
  return (
    <footer
      id="api"
      style={{
        backgroundColor: "#0E1117",
        color: "#F4F1EA",
        borderTop: "1px solid rgba(255,255,255,0.08)",
      }}
      className="mt-12 w-full pt-12 pb-[120px] md:pb-12"
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Logo forceLightText />
            <p
              className="mt-4 max-w-[440px] text-[12px] md:text-[13px] leading-[1.7]"
              style={{ color: "#A3A9B8" }}
            >
              Disclaimer: rates are aggregated from third-party sources and shown
              for information only. They are not trading or investment advice, and
              may differ from actual market rates. Always confirm with your dealer.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3
              className="text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: "#A3A9B8" }}
            >
              DEVELOPERS
            </h3>
            <ul className="mt-3.5 flex flex-col gap-2.5 text-[14px]">
              <li>
                <Link href="/docs" className="hover:underline">
                  API Documentation
                </Link>
              </li>
              <li>
                <Link href="/#embed" className="hover:underline">
                  Embed Ticker
                </Link>
              </li>
              <li>
                {onOpenHealth ? (
                  <button
                    type="button"
                    onClick={onOpenHealth}
                    className="hover:underline text-left"
                  >
                    System Status
                  </button>
                ) : (
                  <Link href="/#api" className="hover:underline">
                    System Status
                  </Link>
                )}
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3
              className="text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: "#A3A9B8" }}
            >
              MARKETS
            </h3>
            <ul className="mt-3.5 flex flex-col gap-2.5 text-[14px]">
              <li>
                <Link href="/gold" className="hover:underline">
                  Gold & Silver
                </Link>
              </li>
              <li>
                <Link href="/#fx" className="hover:underline">
                  Currency
                </Link>
              </li>
              <li>
                <Link href="/calculators/gold" className="hover:underline">
                  Gold Calculator
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 border-t pt-6 text-[12px]"
          style={{
            borderColor: "rgba(255,255,255,0.1)",
            color: "#A3A9B8",
          }}
        >
          Sources: gold-api · open.er-api · CoinGecko · PSX · PSO/OGRA
        </div>
      </div>
    </footer>
  );
}
