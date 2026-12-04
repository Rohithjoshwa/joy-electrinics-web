import { OverviewCharts } from "@/components/admin/OverviewCharts";
import { BOOKING_STATUSES } from "@/lib/data/business-defaults";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/lib/supabase/require-admin";

export const dynamic = "force-dynamic";

function groupByDate(rows: Array<{ created_at: string }>) {
  const map = new Map<string, number>();
  for (const row of rows) {
    const day = row.created_at.slice(0, 10);
    map.set(day, (map.get(day) || 0) + 1);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, count]) => ({ date, count }));
}

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const adminClient = createAdminClient();

  if (!adminClient) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Supabase service role is not configured.
      </p>
    );
  }

  const [profilesRes, loginEventsRes, activeSessionsRes, bookingsRes, reviewsRes, messagesRes, enquiriesRes] =
    await Promise.all([
      adminClient.from("profiles").select("id, role, created_at"),
      adminClient.from("login_events").select("id, event_type, created_at"),
      adminClient
        .from("user_sessions")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      adminClient
        .from("service_bookings")
        .select("id, status, service_name, created_at"),
      adminClient.from("reviews").select("id, status"),
      adminClient.from("contact_messages").select("id, is_read"),
      adminClient.from("product_enquiries").select("id", { count: "exact", head: true }),
    ]);

  const profiles = profilesRes.data || [];
  const totalUsers = profiles.length;
  const totalCustomers = profiles.filter((p) => p.role === "customer").length;

  const loginEvents = loginEventsRes.data || [];
  const successfulLogins = loginEvents.filter((e) => e.event_type === "login").length;
  const activeSessions = activeSessionsRes.count || 0;

  const bookings = bookingsRes.data || [];
  const reviews = reviewsRes.data || [];
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const messages = messagesRes.data || [];
  const unreadMessages = messages.filter((m) => !m.is_read).length;
  const enquiriesCount = enquiriesRes.count || 0;

  const statusCounts = BOOKING_STATUSES.map((status) => ({
    name: status,
    value: bookings.filter((b) => b.status === status).length,
  })).filter((s) => s.value > 0);

  const serviceCountMap = new Map<string, number>();
  for (const b of bookings) {
    serviceCountMap.set(b.service_name, (serviceCountMap.get(b.service_name) || 0) + 1);
  }
  const topServices = Array.from(serviceCountMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  const kpis = [
    { label: "Total Users", value: totalUsers, sub: `${totalCustomers} customers` },
    {
      label: "Login Events",
      value: successfulLogins,
      sub: `${activeSessions} active session(s)`,
    },
    { label: "Total Bookings", value: bookings.length, sub: `${bookings.filter((b) => b.status === "Pending").length} pending` },
    { label: "Reviews", value: reviews.length, sub: `${pendingReviews} pending moderation` },
    { label: "Messages", value: messages.length, sub: `${unreadMessages} unread` },
    { label: "Product Enquiries", value: enquiriesCount, sub: "WhatsApp clicks logged" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="text-xs font-medium text-[var(--muted)]">{kpi.label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text)]">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Bookings by status breakdown */}
      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Bookings by Status
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {BOOKING_STATUSES.map((status) => (
            <div
              key={status}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
            >
              <p className="text-[11px] text-[var(--muted)]">{status}</p>
              <p className="mt-1 text-xl font-semibold text-[var(--text)]">
                {bookings.filter((b) => b.status === status).length}
              </p>
            </div>
          ))}
        </div>
      </div>

      <OverviewCharts
        registrationsOverTime={groupByDate(profiles)}
        bookingsOverTime={groupByDate(bookings)}
        topServices={topServices}
        statusDistribution={statusCounts}
      />
    </div>
  );
}
