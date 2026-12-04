import { SettingsManager } from "@/components/admin/SettingsManager";
import { getPublicSiteData } from "@/lib/data/public-queries";
import { requireAdminPage } from "@/lib/supabase/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const { settings, expert } = await getPublicSiteData();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Site &amp; Expert Settings
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Changes here update the public Home, About, Contact, and Footer pages.
        </p>
      </div>
      <SettingsManager initialSite={settings} initialExpert={expert} />
    </div>
  );
}
