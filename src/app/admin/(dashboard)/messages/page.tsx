import { MessagesClient } from "@/components/admin/MessagesClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { ContactMessageRow } from "@/types/database";

export default async function AdminMessagesPage() {
  const { supabase, role } = await requireAdmin();
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <MessagesClient
      initialMessages={(data || []) as ContactMessageRow[]}
      disabled={role === "viewer"}
    />
  );
}
