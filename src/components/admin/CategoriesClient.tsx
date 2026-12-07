"use client";

import * as React from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SingleImageUploader } from "@/components/admin/ImageUploader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Field, Switch } from "@/components/ui/Field";
import { Input, Textarea } from "@/components/ui/FormInputs";
import { toSlug } from "@/lib/utils/slug";
import { deleteCategory, saveCategory } from "@/server/actions/cms";
import type { EventCategoryRow } from "@/types/database";

export function CategoriesClient({
  initialCategories,
  disabled,
}: {
  initialCategories: EventCategoryRow[];
  disabled?: boolean;
}) {
  const [items, setItems] = React.useState(initialCategories);
  const [editing, setEditing] = React.useState<Partial<EventCategoryRow> | null>(
    null
  );
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] =
    React.useState<EventCategoryRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveCategory({
      ...editing,
      slug: editing.slug || toSlug(editing.name || ""),
    });
    setSaving(false);
    if (!res.ok || !res.row) {
      toast.error(res.message);
      return;
    }
    const saved = res.row as EventCategoryRow;
    setItems((prev) => {
      const idx = prev.findIndex((c) => c.id === saved.id);
      if (idx >= 0) return prev.map((c) => (c.id === saved.id ? saved : c));
      return [...prev, saved];
    });
    setEditing(null);
    toast.success(res.message);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteCategory(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setItems((prev) => prev.filter((c) => c.id !== deleteTarget.id));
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
            Event &amp; Audience Categories
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage audience groups shown on the homepage and event filters.
          </p>
        </div>
        {!disabled ? (
          <Button
            variant="primary"
            onClick={() =>
              setEditing({
                name: "",
                slug: "",
                tagline: "",
                description: "",
                image_path: null,
                color: "#294B3B",
                show_on_homepage: true,
                sort_order: items.length + 1,
              })
            }
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((cat) => (
          <Card key={cat.id} className="p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full inline-block"
                    style={{ backgroundColor: cat.color }}
                  />
                  <h2 className="font-display text-xl font-semibold text-forest-deep">
                    {cat.name}
                  </h2>
                </div>
                <p className="text-xs text-terracotta-deep font-medium mt-0.5">
                  {cat.tagline || cat.slug}
                </p>
                <p className="mt-2 text-sm text-muted line-clamp-3">
                  {cat.description}
                </p>
              </div>
              <Badge tone={cat.show_on_homepage ? "sage" : "neutral"}>
                {cat.show_on_homepage ? "Homepage" : "Filter Only"}
              </Badge>
            </div>

            {!disabled ? (
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-sage/25">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(cat)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-700"
                  onClick={() => setDeleteTarget(cat)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </Button>
              </div>
            ) : null}
          </Card>
        ))}
      </div>

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit Category" : "New Category"}
        maxWidth="max-w-lg"
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Name" required>
                <Input
                  required
                  value={editing.name || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: editing.id ? editing.slug : toSlug(e.target.value),
                    })
                  }
                />
              </Field>
              <Field label="Slug" required>
                <Input
                  required
                  value={editing.slug || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: toSlug(e.target.value) })
                  }
                />
              </Field>
            </div>
            <Field label="Tagline">
              <Input
                value={editing.tagline || ""}
                onChange={(e) =>
                  setEditing({ ...editing, tagline: e.target.value })
                }
              />
            </Field>
            <Field label="Description">
              <Textarea
                rows={3}
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Accent Color">
                <Input
                  type="color"
                  value={editing.color || "#294B3B"}
                  onChange={(e) =>
                    setEditing({ ...editing, color: e.target.value })
                  }
                  className="h-10 p-1"
                />
              </Field>
              <Field label="Sort Order">
                <Input
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      sort_order: Number(e.target.value),
                    })
                  }
                />
              </Field>
            </div>
            <Switch
              checked={editing.show_on_homepage ?? true}
              onCheckedChange={(v) =>
                setEditing({ ...editing, show_on_homepage: v })
              }
              label="Show on Homepage"
            />
            <div>
              <p className="text-sm font-medium text-charcoal mb-2">
                Category Image
              </p>
              <SingleImageUploader
                value={editing.image_path}
                onChange={(p) => setEditing({ ...editing, image_path: p })}
                purpose="category"
              />
            </div>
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
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Existing events in this category will remain as uncategorized.`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
