import { EventEditor } from "@/components/admin/EventEditor";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { EventCategoryRow } from "@/types/database";

export default async function NewEventPage() {
  const { supabase, role } = await requireAdmin();

  const { data: categories } = await supabase
    .from("event_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <EventEditor
      initialCategories={(categories || []) as EventCategoryRow[]}
      disabled={role === "viewer"}
    />
  );
}
