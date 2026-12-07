import { NewsletterClient } from "@/components/admin/NewsletterClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { NewsletterSubscriberRow } from "@/types/database";

export default async function AdminNewsletterPage() {
  const { supabase, role } = await requireAdmin();
  const { data } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <NewsletterClient
      initialSubscribers={(data || []) as NewsletterSubscriberRow[]}
      disabled={role === "viewer"}
    />
  );
}
