import { DEFAULT_SITE_SETTINGS } from "@/lib/data/defaults";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { safeWebUrl } from "@/lib/utils/safe-url";
import type { SiteSettingsMap } from "@/types/database";

export async function getSettings(): Promise<SiteSettingsMap> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_SITE_SETTINGS;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value");

    if (error || !data) return DEFAULT_SITE_SETTINGS;

    const merged: SiteSettingsMap = structuredClone(DEFAULT_SITE_SETTINGS);
    for (const row of data) {
      const k = row.key as keyof SiteSettingsMap;
      if (k in merged && row.value && typeof row.value === "object") {
        merged[k] = {
          ...(merged[k] as Record<string, unknown>),
          ...(row.value as Record<string, unknown>),
        } as never;
      }
    }
    merged.social.instagram = safeWebUrl(merged.social.instagram) || "";
    merged.social.facebook = safeWebUrl(merged.social.facebook) || "";
    merged.social.youtube = safeWebUrl(merged.social.youtube) || "";
    merged.social.whatsapp = safeWebUrl(merged.social.whatsapp) || "";
    merged.instagram.profileUrl = safeWebUrl(merged.instagram.profileUrl) || "";
    return merged;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
