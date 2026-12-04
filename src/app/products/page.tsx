import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ConfigNotice } from "@/components/ui/ConfigNotice";
import { PRODUCT_CATEGORIES } from "@/lib/data/business-defaults";
import {
  getPublicProducts,
  getPublicSiteData,
} from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Products",
  description:
    "Explore Televisions, Smart TVs, Speakers, Home Theatre Systems, Audio Systems and Accessories at JOY ELECTRONICS, Pollachi.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [{ settings }, { products, dbConfigured }] = await Promise.all([
    getPublicSiteData(),
    getPublicProducts(),
  ]);

  const categories =
    Array.isArray(settings.product_categories) &&
    settings.product_categories.length > 0
      ? settings.product_categories
      : PRODUCT_CATEGORIES;

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          {settings.business_name}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-6xl">
          Products.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
          Televisions, Smart TVs, speakers, home theatre systems, audio systems
          and accessories. Tap Enquire on any item to chat directly on WhatsApp.
        </p>
      </div>

      {!dbConfigured && (
        <div className="mt-6">
          <ConfigNotice
            compact
            title="Product database is not configured yet"
            description="Connect your Supabase credentials in .env.local to publish and manage live store products from the Admin Dashboard."
          />
        </div>
      )}

      <div className="mt-10">
        <ProductCatalog
          products={products}
          categories={categories}
          whatsappNumber={settings.whatsapp_number}
          initialCategory={params.category}
        />
      </div>
    </div>
  );
}
