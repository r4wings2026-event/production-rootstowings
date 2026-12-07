import { ContentManagerClient } from "@/components/admin/ContentManagerClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data/defaults";
import type { SiteSettingsMap } from "@/types/database";

export default async function AdminContentPage() {
  const { supabase, role } = await requireAdmin();

  const { data } = await supabase.from("site_settings").select("key, value");
  const merged: SiteSettingsMap = structuredClone(DEFAULT_SITE_SETTINGS);
  for (const row of data || []) {
    const k = row.key as keyof SiteSettingsMap;
    if (k in merged && row.value && typeof row.value === "object") {
      merged[k] = {
        ...(merged[k] as Record<string, unknown>),
        ...(row.value as Record<string, unknown>),
      } as never;
    }
  }

  return (
    <ContentManagerClient
      initialSettings={merged}
      disabled={role === "viewer"}
    />
  );
}
