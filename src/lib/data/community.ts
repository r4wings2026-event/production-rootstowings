import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { safeWebUrl } from "@/lib/utils/safe-url";
import type {
  ImpactStatRow,
  InstagramPostRow,
  TestimonialRow,
} from "@/types/database";

export async function getTestimonials(): Promise<TestimonialRow[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data as TestimonialRow[];
  } catch {
    return [];
  }
}

export async function getImpactStats(): Promise<ImpactStatRow[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("impact_stats")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data as ImpactStatRow[];
  } catch {
    return [];
  }
}

export interface InstagramFeedItem {
  id: string;
  imageUrl: string;
  permalink: string;
  caption: string;
}

export async function getInstagramFeed(): Promise<InstagramFeedItem[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (token) {
    try {
      const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=6&access_token=${encodeURIComponent(
        token
      )}`;
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{
            id: string;
            caption?: string;
            media_type?: string;
            media_url?: string;
            thumbnail_url?: string;
            permalink?: string;
          }>;
        };
        const items = (json.data || [])
          .filter((item) => item.media_url || item.thumbnail_url)
          .slice(0, 6)
          .map((item) => ({
            id: item.id,
            imageUrl:
              item.media_type === "VIDEO"
                ? item.thumbnail_url || item.media_url || ""
                : item.media_url || "",
            permalink: item.permalink || "",
            caption: item.caption || "",
          }));
        if (items.length > 0) return items;
      }
    } catch {
      // Fall back to manual Instagram posts
    }
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("instagram_posts")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(6);

    if (error || !data) return [];
    return (data as InstagramPostRow[]).map((p) => ({
      id: p.id,
      imageUrl: p.image_path,
      permalink: safeWebUrl(p.permalink) || "",
      caption: p.caption,
    }));
  } catch {
    return [];
  }
}
