import "server-only";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AdminRole, AdminUserRow } from "@/types/database";

export interface AdminContext {
  user: User;
  admin: AdminUserRow;
  role: AdminRole;
  supabase: SupabaseClient;
}

export async function getAdminContext(): Promise<AdminContext | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<AdminUserRow>();

  if (adminError || !adminRow) {
    return null;
  }

  return {
    user,
    admin: adminRow,
    role: adminRow.role,
    supabase,
  };
}

export async function requireAdmin(): Promise<AdminContext> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/admin/login?error=config");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<AdminUserRow>();

  if (!adminRow) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=unauthorized");
  }

  return {
    user,
    admin: adminRow,
    role: adminRow.role,
    supabase,
  };
}

export async function requireEditor(): Promise<AdminContext> {
  const ctx = await requireAdmin();
  if (ctx.role !== "owner" && ctx.role !== "editor") {
    throw new Error("Editor permissions are required for this action.");
  }
  return ctx;
}

export async function requireOwner(): Promise<AdminContext> {
  const ctx = await requireAdmin();
  if (ctx.role !== "owner") {
    throw new Error("Owner permissions are required for this action.");
  }
  return ctx;
}
