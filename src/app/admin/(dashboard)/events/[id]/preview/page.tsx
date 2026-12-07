import { notFound } from "next/navigation";
import { EventDetailView } from "@/components/events/EventDetailView";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { sanitizeEditorialHtml } from "@/lib/utils/sanitize";
import type { EventImageRow, EventWithCategory } from "@/types/database";

export default async function AdminEventPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: event }, { data: images }] = await Promise.all([
    supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("event_images")
      .select("*")
      .eq("event_id", id)
      .order("sort_order", { ascending: true }),
  ]);

  if (!event) {
    notFound();
  }

  const typedEvent = event as unknown as EventWithCategory;
  const cleanHtml = sanitizeEditorialHtml(typedEvent.description);

  return (
    <EventDetailView
      event={typedEvent}
      cleanDescriptionHtml={cleanHtml}
      images={(images || []) as EventImageRow[]}
      isPreview
    />
  );
}
