import { UsersManager } from "@/components/admin/UsersManager";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/lib/supabase/require-admin";
import type { LoginEvent, Profile, ServiceBooking } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdminPage();
  const adminClient = createAdminClient();

  let users: Profile[] = [];
  let loginEvents: LoginEvent[] = [];
  let bookings: ServiceBooking[] = [];

  if (adminClient) {
    const [uRes, lRes, bRes] = await Promise.all([
      adminClient
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
      adminClient
        .from("login_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      adminClient
        .from("service_bookings")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    users = (uRes.data || []) as Profile[];
    loginEvents = (lRes.data || []) as LoginEvent[];
    bookings = (bRes.data || []) as ServiceBooking[];
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Users &amp; Customers
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Inspect registration dates, last login, login events, bookings, and account status.
        </p>
      </div>
      <UsersManager
        initialUsers={users}
        loginEvents={loginEvents}
        bookings={bookings}
      />
    </div>
  );
}
