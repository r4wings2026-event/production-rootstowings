import { GalleryManagerClient } from "@/components/admin/GalleryManagerClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type {
  EventCategoryRow,
  EventImageRow,
  EventRow,
} from "@/types/database";

export default async function AdminGalleryPage() {
  const { supabase, role } = await requireAdmin();

  const [{ data: images }, { data: events }, { data: categories }] =
    await Promise.all([
      supabase
        .from("event_images")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("events")
        .select("id, title")
        .order("event_date", { ascending: false }),
      supabase
        .from("event_categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
    ]);

  return (
    <GalleryManagerClient
      initialImages={(images || []) as EventImageRow[]}
      events={(events || []) as Array<Pick<EventRow, "id" | "title">>}
      categories={(categories || []) as Array<Pick<EventCategoryRow, "id" | "name">>}
      disabled={role === "viewer"}
    />
  );
}
