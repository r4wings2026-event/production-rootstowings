import { ImpactClient } from "@/components/admin/ImpactClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { ImpactStatRow } from "@/types/database";

export default async function AdminImpactPage() {
  const { supabase, role } = await requireAdmin();
  const { data } = await supabase
    .from("impact_stats")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <ImpactClient
      initialStats={(data || []) as ImpactStatRow[]}
      disabled={role === "viewer"}
    />
  );
}
