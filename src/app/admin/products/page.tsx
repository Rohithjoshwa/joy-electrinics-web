import { ProductsServicesManager } from "@/components/admin/ProductsServicesManager";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/lib/supabase/require-admin";
import type { ProductItem, ServiceItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdminPage();
  const adminClient = createAdminClient();

  let products: ProductItem[] = [];
  let services: ServiceItem[] = [];

  if (adminClient) {
    const [pRes, sRes] = await Promise.all([
      adminClient
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }),
      adminClient
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);
    products = (pRes.data || []) as ProductItem[];
    services = (sRes.data || []) as ServiceItem[];
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Products &amp; Services
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Manage store inventory, pricing, images, and reorder repair services.
        </p>
      </div>
      <ProductsServicesManager
        initialProducts={products}
        initialServices={services}
      />
    </div>
  );
}
