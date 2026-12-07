import { EventsListClient } from "@/components/admin/EventsListClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { EventCategoryRow, EventWithCategory } from "@/types/database";

export default async function AdminEventsPage() {
  const { supabase, role } = await requireAdmin();

  const [{ data: eventsData }, { data: catsData }] = await Promise.all([
    supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .order("event_date", { ascending: false }),
    supabase
      .from("event_categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <EventsListClient
      initialEvents={(eventsData || []) as unknown as EventWithCategory[]}
      categories={(catsData || []) as EventCategoryRow[]}
      disabled={role === "viewer"}
    />
  );
}
