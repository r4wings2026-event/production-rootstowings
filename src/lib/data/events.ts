import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { getTodayIST } from "@/lib/utils/dates";
import { sanitizePostgrestSearchTerm } from "@/lib/utils/safe-url";
import type { EventImageRow, EventWithCategory } from "@/types/database";

export async function getUpcomingEvents(options?: {
  categorySlug?: string;
  limit?: number;
}): Promise<EventWithCategory[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const today = getTodayIST();
    const nowIso = new Date().toISOString();

    let query = supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .eq("status", "published")
      .gte("event_date", today)
      .or(`publish_at.is.null,publish_at.lte.${nowIso}`)
      .order("event_date", { ascending: true })
      .order("start_time", { ascending: true, nullsFirst: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    let list = data as unknown as EventWithCategory[];
    if (options?.categorySlug) {
      list = list.filter((ev) => ev.category?.slug === options.categorySlug);
    }
    return list;
  } catch {
    return [];
  }
}

export async function getPastEvents(options?: {
  limit?: number;
}): Promise<EventWithCategory[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const today = getTodayIST();
    const nowIso = new Date().toISOString();

    let query = supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .in("status", ["published", "completed"])
      .or(`publish_at.is.null,publish_at.lte.${nowIso}`)
      .or(`status.eq.completed,event_date.lt.${today}`)
      .order("event_date", { ascending: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return data as unknown as EventWithCategory[];
  } catch {
    return [];
  }
}

export async function searchEvents(params: {
  tab?: "upcoming" | "past";
  q?: string;
  category?: string;
  from?: string;
  to?: string;
}): Promise<EventWithCategory[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const today = getTodayIST();
    const nowIso = new Date().toISOString();
    const tab = params.tab === "past" ? "past" : "upcoming";

    let query = supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .or(`publish_at.is.null,publish_at.lte.${nowIso}`);

    if (tab === "upcoming") {
      query = query
        .eq("status", "published")
        .gte("event_date", today)
        .order("event_date", { ascending: true })
        .order("start_time", { ascending: true, nullsFirst: false });
    } else {
      query = query
        .in("status", ["published", "completed"])
        .or(`status.eq.completed,event_date.lt.${today}`)
        .order("event_date", { ascending: false });
    }

    if (params.from) {
      query = query.gte("event_date", params.from);
    }
    if (params.to) {
      query = query.lte("event_date", params.to);
    }
    if (params.q && params.q.trim()) {
      const term = sanitizePostgrestSearchTerm(params.q);
      if (term) {
        query = query.or(
          `title.ilike.%${term}%,short_description.ilike.%${term}%,venue.ilike.%${term}%,location.ilike.%${term}%`
        );
      }
    }

    const { data, error } = await query;
    if (error || !data) return [];

    let list = data as unknown as EventWithCategory[];
    if (params.category && params.category !== "all") {
      list = list.filter((ev) => ev.category?.slug === params.category);
    }
    return list;
  } catch {
    return [];
  }
}

export async function getEventBySlug(
  slug: string
): Promise<EventWithCategory | null> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  try {
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from("events")
      .select("*, category:event_categories(*)")
      .eq("slug", slug)
      .in("status", ["published", "completed"])
      .or(`publish_at.is.null,publish_at.lte.${nowIso}`)
      .maybeSingle();

    if (error || !data) return null;
    return data as unknown as EventWithCategory;
  } catch {
    return null;
  }
}

export async function getEventGalleryImages(
  eventId: string
): Promise<EventImageRow[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("event_images")
      .select("*")
      .eq("event_id", eventId)
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data as EventImageRow[];
  } catch {
    return [];
  }
}

export async function getAllPublicEventSlugs(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from("events")
      .select("slug, updated_at")
      .in("status", ["published", "completed"])
      .or(`publish_at.is.null,publish_at.lte.${nowIso}`);

    if (error || !data) return [];
    return data as Array<{ slug: string; updated_at: string }>;
  } catch {
    return [];
  }
}
