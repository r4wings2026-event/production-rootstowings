import { CategoriesClient } from "@/components/admin/CategoriesClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { EventCategoryRow } from "@/types/database";

export default async function AdminCategoriesPage() {
  const { supabase, role } = await requireAdmin();
  const { data } = await supabase
    .from("event_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <CategoriesClient
      initialCategories={(data || []) as EventCategoryRow[]}
      disabled={role === "viewer"}
    />
  );
}
