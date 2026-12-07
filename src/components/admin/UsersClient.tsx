"use client";

import * as React from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input, Select } from "@/components/ui/FormInputs";
import {
  createAdminUser,
  removeAdminUser,
  updateAdminRole,
} from "@/server/actions/cms";
import type { AdminRole, AdminUserRow } from "@/types/database";

export function UsersClient({
  initialUsers,
  currentUserId,
}: {
  initialUsers: AdminUserRow[];
  currentUserId: string;
}) {
  const [users, setUsers] = React.useState(initialUsers);
  const [addOpen, setAddOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [role, setRole] = React.useState<AdminRole>("editor");
  const [creating, setCreating] = React.useState(false);
  const [createdPassword, setCreatedPassword] = React.useState<string | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = React.useState<AdminUserRow | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    const res = await createAdminUser({ email, fullName, role });
    setCreating(false);
    if (!res.ok || !res.row) {
      toast.error(res.message);
      return;
    }
    setUsers((prev) => [...prev, res.row as AdminUserRow]);
    setCreatedPassword(res.tempPassword || null);
    setEmail("");
    setFullName("");
    toast.success(res.message);
  }

  async function handleRoleChange(id: string, nextRole: AdminRole) {
    const res = await updateAdminRole(id, nextRole);
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, role: nextRole } : u))
      );
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function confirmRemove() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await removeAdminUser(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-deep">
            Admin Users
          </h1>
          <p className="mt-1 text-sm text-muted">
            Owner-only access control. Public sign-ups are disabled; only
            authorized administrators listed here can access <code>/admin</code>.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setCreatedPassword(null);
            setAddOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Admin</span>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper/80 border-b border-sage/35 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5">Administrator</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/25">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-forest-deep">
                      {u.full_name || "Administrator"}
                      {u.id === currentUserId ? (
                        <Badge tone="sage" className="ml-2">
                          You
                        </Badge>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="px-5 py-4 max-w-[180px]">
                    <Select
                      disabled={u.id === currentUserId}
                      value={u.role}
                      onChange={(e) =>
                        handleRoleChange(u.id, e.target.value as AdminRole)
                      }
                    >
                      <option value="owner">owner</option>
                      <option value="editor">editor</option>
                      <option value="viewer">viewer</option>
                    </Select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {u.id !== currentUserId ? (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(u)}
                        aria-label="Remove admin"
                        className="rounded-lg p-2 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Administrator"
      >
        {createdPassword ? (
          <div className="space-y-4">
            <p className="text-sm text-charcoal">
              Administrator account created! Share this temporary password
              securely — it will only be shown once:
            </p>
            <div className="flex items-center justify-between rounded-xl border border-sage bg-paper px-4 py-3 font-mono text-sm font-semibold text-forest-deep">
              <span>{createdPassword}</span>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(createdPassword);
                  toast.success("Password copied.");
                }}
                className="rounded-lg p-1.5 hover:bg-white cursor-pointer"
                aria-label="Copy password"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setAddOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <Field label="Full Name" required>
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </Field>
            <Field label="Email Address" required>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Role" required>
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
              >
                <option value="editor">Editor (manage all content)</option>
                <option value="viewer">Viewer (read-only)</option>
                <option value="owner">Owner (full + user management)</option>
              </Select>
            </Field>
            <div className="flex justify-end gap-2 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={creating}>
                Create Admin
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmRemove}
        title="Remove Admin Access"
        message={`Remove dashboard access for ${deleteTarget?.email}?`}
        confirmLabel="Remove"
        loading={deleting}
      />
    </div>
  );
}
