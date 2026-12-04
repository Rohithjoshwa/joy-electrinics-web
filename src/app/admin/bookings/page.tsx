import { BookingsManager } from "@/components/admin/BookingsManager";
import { getPublicSiteData } from "@/lib/data/public-queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/lib/supabase/require-admin";
import type { ServiceBooking } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  await requireAdminPage();
  const [{ services }, adminClient] = await Promise.all([
    getPublicSiteData(),
    Promise.resolve(createAdminClient()),
  ]);

  let bookings: ServiceBooking[] = [];
  if (adminClient) {
    const { data } = await adminClient
      .from("service_bookings")
      .select("*")
      .order("created_at", { ascending: false });
    bookings = (data || []) as ServiceBooking[];
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Service Bookings
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Search, update status, assign technician, view device photos, or contact customers.
        </p>
      </div>
      <BookingsManager initialBookings={bookings} services={services} />
    </div>
  );
}
