"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SingleImageUploader } from "@/components/admin/ImageUploader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { Field, Switch } from "@/components/ui/Field";
import { Input, Textarea } from "@/components/ui/FormInputs";
import { publicImageUrl } from "@/lib/utils/images";
import {
  deleteInstagramPost,
  saveInstagramPost,
} from "@/server/actions/cms";
import type { InstagramPostRow } from "@/types/database";

export function InstagramClient({
  initialPosts,
  hasApiToken,
  disabled,
}: {
  initialPosts: InstagramPostRow[];
  hasApiToken: boolean;
  disabled?: boolean;
}) {
  const [items, setItems] = React.useState(initialPosts);
  const [editing, setEditing] = React.useState<Partial<InstagramPostRow> | null>(
    null
  );
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] =
    React.useState<InstagramPostRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveInstagramPost(editing);
    setSaving(false);
    if (!res.ok || !res.row) {
      toast.error(res.message);
      return;
    }
    const saved = res.row as InstagramPostRow;
    setItems((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) return prev.map((p) => (p.id === saved.id ? saved : p));
      return [saved, ...prev];
    });
    setEditing(null);
    toast.success(res.message);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteInstagramPost(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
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
            Instagram Showcase
          </h1>
          <p className="mt-1 text-sm text-muted">
            {hasApiToken
              ? "INSTAGRAM_ACCESS_TOKEN is active — live posts are fetched automatically. Manual posts below act as fallback."
              : "Curate real Instagram posts manually here, or configure INSTAGRAM_ACCESS_TOKEN for automatic Graph API sync."}
          </p>
        </div>
        {!disabled ? (
          <Button
            variant="primary"
            onClick={() =>
              setEditing({
                image_path: "",
                permalink: "https://www.instagram.com/roots_to_wings_club/",
                caption: "",
                is_published: true,
                sort_order: items.length + 1,
              })
            }
          >
            <Plus className="h-4 w-4" />
            <span>Add Post</span>
          </Button>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((post) => (
            <Card key={post.id} className="overflow-hidden flex flex-col">
              <div className="relative aspect-square bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={publicImageUrl(post.image_path)}
                  alt={post.caption || "Instagram post"}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3">
                  <Badge tone={post.is_published ? "sage" : "neutral"}>
                    {post.is_published ? "Published" : "Hidden"}
                  </Badge>
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p className="text-sm text-charcoal line-clamp-2">
                  {post.caption || "No caption"}
                </p>
                {!disabled ? (
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(post)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-700"
                      onClick={() => setDeleteTarget(post)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center text-sm text-muted">
          No manual Instagram posts added yet. The homepage currently displays a
          follow card linking to @roots_to_wings_club.
        </Card>
      )}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit Instagram Post" : "Add Instagram Post"}
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <p className="text-sm font-medium text-charcoal mb-2">
                Post Image
              </p>
              <SingleImageUploader
                value={editing.image_path}
                onChange={(p) => setEditing({ ...editing, image_path: p || "" })}
                purpose="instagram"
              />
            </div>
            <Field label="Instagram Post URL" required>
              <Input
                type="url"
                required
                value={editing.permalink || ""}
                onChange={(e) =>
                  setEditing({ ...editing, permalink: e.target.value })
                }
              />
            </Field>
            <Field label="Caption">
              <Textarea
                rows={3}
                value={editing.caption || ""}
                onChange={(e) =>
                  setEditing({ ...editing, caption: e.target.value })
                }
              />
            </Field>
            <Switch
              checked={editing.is_published ?? true}
              onCheckedChange={(v) =>
                setEditing({ ...editing, is_published: v })
              }
              label="Published"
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
        title="Delete Post"
        message="Remove this Instagram showcase item?"
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
