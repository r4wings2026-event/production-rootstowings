import { notFound } from "next/navigation";
import { EventEditor } from "@/components/admin/EventEditor";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type {
  EventCategoryRow,
  EventImageRow,
  EventRow,
} from "@/types/database";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, role } = await requireAdmin();

  const [{ data: event }, { data: categories }, { data: images }] =
    await Promise.all([
      supabase.from("events").select("*").eq("id", id).maybeSingle<EventRow>(),
      supabase
        .from("event_categories")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("event_images")
        .select("*")
        .eq("event_id", id)
        .order("sort_order", { ascending: true }),
    ]);

  if (!event) {
    notFound();
  }

  return (
    <EventEditor
      event={event}
      initialCategories={(categories || []) as EventCategoryRow[]}
      initialImages={(images || []) as EventImageRow[]}
      disabled={role === "viewer"}
    />
  );
}
