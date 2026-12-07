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
import { Input, Select, Textarea } from "@/components/ui/FormInputs";
import { deleteTestimonial, saveTestimonial } from "@/server/actions/cms";
import type { EventRow, TestimonialRow } from "@/types/database";

export function TestimonialsClient({
  initialItems,
  events,
  disabled,
}: {
  initialItems: TestimonialRow[];
  events: Array<Pick<EventRow, "id" | "title">>;
  disabled?: boolean;
}) {
  const [items, setItems] = React.useState(initialItems);
  const [editing, setEditing] = React.useState<Partial<TestimonialRow> | null>(
    null
  );
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<TestimonialRow | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveTestimonial(editing);
    setSaving(false);
    if (!res.ok || !res.row) {
      toast.error(res.message);
      return;
    }
    const saved = res.row as TestimonialRow;
    setItems((prev) => {
      const idx = prev.findIndex((t) => t.id === saved.id);
      if (idx >= 0) return prev.map((t) => (t.id === saved.id ? saved : t));
      return [saved, ...prev];
    });
    setEditing(null);
    toast.success(res.message);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteTestimonial(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setItems((prev) => prev.filter((t) => t.id !== deleteTarget.id));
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
            Testimonials
          </h1>
          <p className="mt-1 text-sm text-muted">
            Publish genuine quotes from families, parents, and community members.
          </p>
        </div>
        {!disabled ? (
          <Button
            variant="primary"
            onClick={() =>
              setEditing({
                quote: "",
                author_name: "",
                author_relation: "",
                photo_path: null,
                event_id: null,
                is_published: true,
                sort_order: items.length + 1,
              })
            }
          >
            <Plus className="h-4 w-4" />
            <span>Add Testimonial</span>
          </Button>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((t) => (
            <Card key={t.id} className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={t.is_published ? "sage" : "neutral"}>
                    {t.is_published ? "Published" : "Draft"}
                  </Badge>
                  {t.is_sample ? <Badge tone="honey">Sample</Badge> : null}
                </div>
                <p className="mt-3 font-display text-lg text-forest-deep">
                  “{t.quote}”
                </p>
                <p className="mt-3 text-sm font-semibold text-charcoal">
                  {t.author_name}
                </p>
                {t.author_relation ? (
                  <p className="text-xs text-muted">{t.author_relation}</p>
                ) : null}
              </div>

              {!disabled ? (
                <div className="flex justify-end gap-2 pt-3 border-t border-sage/25">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(t)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-700"
                    onClick={() => setDeleteTarget(t)}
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
          No testimonials yet. Only publish real feedback from club participants.
        </Card>
      )}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit Testimonial" : "New Testimonial"}
        maxWidth="max-w-lg"
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <Field label="Quote" required>
              <Textarea
                required
                rows={4}
                value={editing.quote || ""}
                onChange={(e) =>
                  setEditing({ ...editing, quote: e.target.value })
                }
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Person's Name" required>
                <Input
                  required
                  value={editing.author_name || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, author_name: e.target.value })
                  }
                />
              </Field>
              <Field label="Relationship to Club / Event">
                <Input
                  value={editing.author_relation || ""}
                  placeholder="e.g., Parent, Little Explorers"
                  onChange={(e) =>
                    setEditing({ ...editing, author_relation: e.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="Related Event (Optional)">
              <Select
                value={editing.event_id || ""}
                onChange={(e) =>
                  setEditing({ ...editing, event_id: e.target.value || null })
                }
              >
                <option value="">None</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </Select>
            </Field>
            <div>
              <p className="text-sm font-medium text-charcoal mb-2">
                Optional Photo
              </p>
              <SingleImageUploader
                value={editing.photo_path}
                onChange={(p) => setEditing({ ...editing, photo_path: p })}
                purpose="testimonial"
              />
            </div>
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
        title="Delete Testimonial"
        message={`Delete testimonial by "${deleteTarget?.author_name}"?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
