import { SignOutButton } from "@/components/account/SignOutButton";
import { AdminNav } from "@/components/admin/AdminNav";
import { RealtimeBookingAlert } from "@/components/admin/RealtimeBookingAlert";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSmsConfigStatus } from "@/lib/supabase/config";
import { requireAdminPage } from "@/lib/supabase/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireAdminPage();
  const smsStatus = getSmsConfigStatus();

  let initialSmsFailures = 0;
  const adminClient = createAdminClient();
  if (adminClient) {
    const { count } = await adminClient
      .from("notification_logs")
      .select("id", { count: "exact", head: true })
      .in("status", ["failed", "not_configured"]);
    initialSmsFailures = count || 0;
  }

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Owner Console
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            JOY ELECTRONICS Admin
          </h1>
          <p className="text-xs text-[var(--muted)]">
            Signed in as {profile.full_name} ({profile.email})
          </p>
        </div>
        <SignOutButton />
      </div>

      <div className="mb-6">
        <RealtimeBookingAlert
          initialSmsFailures={initialSmsFailures}
          smsConfigured={smsStatus.configured}
        />
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <AdminNav />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
