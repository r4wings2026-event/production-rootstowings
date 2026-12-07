import { InstagramClient } from "@/components/admin/InstagramClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { InstagramPostRow } from "@/types/database";

export default async function AdminInstagramPage() {
  const { supabase, role } = await requireAdmin();
  const { data } = await supabase
    .from("instagram_posts")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <InstagramClient
      initialPosts={(data || []) as InstagramPostRow[]}
      hasApiToken={Boolean(process.env.INSTAGRAM_ACCESS_TOKEN)}
      disabled={role === "viewer"}
    />
  );
}
