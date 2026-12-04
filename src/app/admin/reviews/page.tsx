import { ReviewsManager } from "@/components/admin/ReviewsManager";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/lib/supabase/require-admin";
import type { ReviewItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdminPage();
  const adminClient = createAdminClient();

  let reviews: ReviewItem[] = [];
  if (adminClient) {
    const { data } = await adminClient
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    reviews = (data || []) as ReviewItem[];
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Reviews Moderation
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Approve, reject, or delete customer reviews before public display.
        </p>
      </div>
      <ReviewsManager initialReviews={reviews} />
    </div>
  );
}
