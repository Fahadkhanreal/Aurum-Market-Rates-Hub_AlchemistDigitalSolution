import { FeedsTableClient } from "@/components/admin/FeedsTableClient";
import { getAdminFeedHealth } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminFeedsPage() {
  const feeds = await getAdminFeedHealth();

  return (
    <FeedsTableClient
      feeds={feeds}
      showSyncAction={true}
      subtitle="source: /api/health/scrapers"
    />
  );
}
