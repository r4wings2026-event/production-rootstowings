import { Toaster } from "sonner";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth/requireAdmin";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role } = await requireAdmin();

  return (
    <>
      <AdminShell userEmail={user.email || ""} role={role}>
        {children}
      </AdminShell>
      <Toaster position="bottom-right" richColors />
    </>
  );
}
