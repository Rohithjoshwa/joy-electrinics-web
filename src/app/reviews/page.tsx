import { ReviewSection } from "@/components/reviews/ReviewSection";
import {
  getApprovedReviews,
  getPublicSiteData,
} from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reviews",
  description:
    "Read verified customer reviews for JOY ELECTRONICS in Pollachi and submit your own feedback.",
};

export default async function ReviewsPage() {
  const [{ services }, reviewsData] = await Promise.all([
    getPublicSiteData(),
    getApprovedReviews(),
  ]);

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Verified Feedback
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-6xl">
          Reviews.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
          Honest ratings from real JOY ELECTRONICS customers. Every review is
          moderated before publication.
        </p>
      </div>

      <div className="mt-12">
        <ReviewSection
          reviews={reviewsData.reviews}
          averageRating={reviewsData.averageRating}
          totalCount={reviewsData.totalCount}
          services={services}
          dbConfigured={reviewsData.dbConfigured}
        />
      </div>
    </div>
  );
}
