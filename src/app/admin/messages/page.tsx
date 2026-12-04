import { MessagesManager } from "@/components/admin/MessagesManager";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/lib/supabase/require-admin";
import type { ContactMessage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdminPage();
  const adminClient = createAdminClient();

  let messages: ContactMessage[] = [];
  if (adminClient) {
    const { data } = await adminClient
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    messages = (data || []) as ContactMessage[];
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Contact Messages
        </h2>
        <p className="text-xs text-[var(--muted)]">
          Reply directly by phone or WhatsApp and mark messages read or unread.
        </p>
      </div>
      <MessagesManager initialMessages={messages} />
    </div>
  );
}
