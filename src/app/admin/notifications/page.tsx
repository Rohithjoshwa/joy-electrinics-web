import { NotificationsManager } from "@/components/admin/NotificationsManager";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSmsConfigStatus } from "@/lib/supabase/config";
import { requireAdminPage } from "@/lib/supabase/require-admin";
import type { NotificationLog } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  await requireAdminPage();
  const smsConfig = getSmsConfigStatus();
  const adminClient = createAdminClient();

  let logs: NotificationLog[] = [];
  if (adminClient) {
    const { data } = await adminClient
      .from("notification_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    logs = (data || []) as NotificationLog[];
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          SMS Notification Logs
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Provider: <strong className="uppercase">{smsConfig.provider}</strong> ·{" "}
          {smsConfig.configured
            ? "Credentials detected"
            : `Not configured (missing: ${smsConfig.missing.join(", ")})`}
        </p>
      </div>
      <NotificationsManager initialLogs={logs} />
    </div>
  );
}
