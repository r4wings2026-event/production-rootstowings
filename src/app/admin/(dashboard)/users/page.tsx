import { UsersClient } from "@/components/admin/UsersClient";
import { requireOwner } from "@/lib/auth/requireAdmin";
import type { AdminUserRow } from "@/types/database";

export default async function AdminUsersPage() {
  const { supabase, user } = await requireOwner();
  const { data } = await supabase
    .from("admin_users")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <UsersClient
      initialUsers={(data || []) as AdminUserRow[]}
      currentUserId={user.id}
    />
  );
}
