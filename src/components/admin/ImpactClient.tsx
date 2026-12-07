"use client";

import * as React from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Field, Switch } from "@/components/ui/Field";
import { Input } from "@/components/ui/FormInputs";
import { deleteImpactStat, saveImpactStat } from "@/server/actions/cms";
import type { ImpactStatRow } from "@/types/database";

export function ImpactClient({
  initialStats,
  disabled,
}: {
  initialStats: ImpactStatRow[];
  disabled?: boolean;
}) {
  const [items, setItems] = React.useState(initialStats);
  const [editing, setEditing] = React.useState<Partial<ImpactStatRow> | null>(
    null
  );
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ImpactStatRow | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveImpactStat(editing);
    setSaving(false);
    if (!res.ok || !res.row) {
      toast.error(res.message);
      return;
    }
    const saved = res.row as ImpactStatRow;
    setItems((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id);
      if (idx >= 0) return prev.map((s) => (s.id === saved.id ? saved : s));
      return [...prev, saved];
    });
    setEditing(null);
    toast.success(res.message);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteImpactStat(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setItems((prev) => prev.filter((s) => s.id !== deleteTarget.id));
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
            Impact Statistics
          </h1>
          <p className="mt-1 text-sm text-muted">
            Enter real, verified figures only (e.g., Events Organized, People
            Reached). When empty, the site displays an introductory message.
          </p>
        </div>
        {!disabled ? (
          <Button
            variant="primary"
            onClick={() =>
              setEditing({
                label: "",
                value: 0,
                suffix: "+",
                description: "",
                is_published: true,
                sort_order: items.length + 1,
              })
            }
          >
            <Plus className="h-4 w-4" />
            <span>Add Statistic</span>
          </Button>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((stat) => (
            <Card key={stat.id} className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={stat.is_published ? "sage" : "neutral"}>
                    {stat.is_published ? "Published" : "Hidden"}
                  </Badge>
                  {stat.is_sample ? <Badge tone="honey">Sample</Badge> : null}
                </div>
                <p className="mt-3 font-display text-4xl font-semibold text-forest-deep">
                  {stat.value.toLocaleString("en-IN")}
                  {stat.suffix}
                </p>
                <p className="mt-1 text-base font-semibold text-charcoal">
                  {stat.label}
                </p>
                {stat.description ? (
                  <p className="mt-1 text-xs text-muted">{stat.description}</p>
                ) : null}
              </div>

              {!disabled ? (
                <div className="flex justify-end gap-2 pt-3 border-t border-sage/25">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(stat)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-700"
                    onClick={() => setDeleteTarget(stat)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center text-sm text-muted">
          No impact statistics published yet. Add real numbers once your events
          are underway.
        </Card>
      )}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit Impact Statistic" : "New Impact Statistic"}
        maxWidth="max-w-md"
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <Field label="Label" required>
              <Input
                required
                placeholder="e.g., Events Organized"
                value={editing.label || ""}
                onChange={(e) =>
                  setEditing({ ...editing, label: e.target.value })
                }
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Value" required>
                <Input
                  type="number"
                  min={0}
                  required
                  value={editing.value ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, value: Number(e.target.value) })
                  }
                />
              </Field>
              <Field label="Suffix (Optional)">
                <Input
                  placeholder="+"
                  value={editing.suffix || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, suffix: e.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="Short Description">
              <Input
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </Field>
            <Switch
              checked={editing.is_published ?? true}
              onCheckedChange={(v) =>
                setEditing({ ...editing, is_published: v })
              }
              label="Published on website"
            />
            <div className="flex justify-end gap-2 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save
              </Button>
            </div>
          </form>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Statistic"
        message={`Delete "${deleteTarget?.label}"?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
