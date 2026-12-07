export const dynamic = "force-dynamic";

export default function AdminKeysPage() {
  const vars = [
    {
      name: "NEXT_PUBLIC_SUPABASE_URL",
      configured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      required: true,
    },
    {
      name: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      configured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      required: true,
    },
    {
      name: "SUPABASE_SERVICE_ROLE_KEY",
      configured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      required: true,
    },
    {
      name: "CRON_SECRET",
      configured: Boolean(process.env.CRON_SECRET),
      required: true,
    },
    {
      name: "ADMIN_EMAILS",
      configured: Boolean(process.env.ADMIN_EMAILS),
      required: true,
    },
    {
      name: "GOLD_API_KEY",
      configured: Boolean(process.env.GOLD_API_KEY),
      required: false,
    },
    {
      name: "METALS_DEV_API_KEY",
      configured: Boolean(process.env.METALS_DEV_API_KEY),
      required: false,
    },
  ];

  return (
    <div className="aurum-card rounded-[24px] p-6 md:p-8 max-w-[760px]">
      <h2 className="font-display text-[22px] md:text-[26px] font-bold">
        Keys & environment
      </h2>

      <div
        style={{ borderColor: "var(--border)" }}
        className="mt-6 divide-y"
      >
        {vars.map((v) => {
          const dotColor = v.configured
            ? "var(--up)"
            : v.required
              ? "var(--dn)"
              : "var(--am)";
          const statusLabel = v.configured
            ? "Configured"
            : v.required
              ? "Missing"
              : "Optional · not set";

          return (
            <div
              key={v.name}
              style={{ borderColor: "var(--border)" }}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <code className="font-mono-code text-[13px] font-medium">
                {v.name}
              </code>
              <span
                style={{ color: dotColor }}
                className="inline-flex items-center gap-2 text-[13px] font-semibold"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: dotColor }}
                  aria-hidden="true"
                />
                {statusLabel}
              </span>
            </div>
          );
        })}
      </div>

      <p style={{ color: "var(--mu)" }} className="mt-6 text-[13px]">
        Values are never shown here. Edit them in your host&apos;s environment
        settings.
      </p>
    </div>
  );
}
