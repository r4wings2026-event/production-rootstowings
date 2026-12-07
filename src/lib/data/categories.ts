import { DEFAULT_CATEGORIES } from "@/lib/data/defaults";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { EventCategoryRow } from "@/types/database";

export async function getCategories(): Promise<EventCategoryRow[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_CATEGORIES;

  try {
    const { data, error } = await supabase
      .from("event_categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_CATEGORIES;
    return data as EventCategoryRow[];
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function getHomepageCategories(): Promise<EventCategoryRow[]> {
  const all = await getCategories();
  return all.filter((c) => c.show_on_homepage);
}
