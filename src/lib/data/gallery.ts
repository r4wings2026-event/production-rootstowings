import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { GalleryImageWithEvent } from "@/types/database";

export async function getGalleryImages(options?: {
  eventSlug?: string;
  limit?: number;
}): Promise<GalleryImageWithEvent[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    let query = supabase
      .from("event_images")
      .select(
        "*, event:events(id, title, slug, event_date), category:event_categories(id, name, slug)"
      )
      .eq("is_published", true)
      .eq("show_in_gallery", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    let list = data as unknown as GalleryImageWithEvent[];
    if (options?.eventSlug && options.eventSlug !== "all") {
      list = list.filter((img) => img.event?.slug === options.eventSlug);
    }
    return list;
  } catch {
    return [];
  }
}

export async function getGalleryEvents(): Promise<
  Array<{ id: string; title: string; slug: string; event_date: string }>
> {
  const images = await getGalleryImages();
  const seen = new Map<
    string,
    { id: string; title: string; slug: string; event_date: string }
  >();
  for (const img of images) {
    if (img.event && !seen.has(img.event.id)) {
      seen.set(img.event.id, img.event);
    }
  }
  return Array.from(seen.values()).sort((a, b) =>
    b.event_date.localeCompare(a.event_date)
  );
}
