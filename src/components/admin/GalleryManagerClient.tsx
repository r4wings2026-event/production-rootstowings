"use client";

import * as React from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CheckSquare,
  GripVertical,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { uploadSingleImage } from "@/components/admin/ImageUploader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Input, Select } from "@/components/ui/FormInputs";
import { publicImageUrl } from "@/lib/utils/images";
import {
  bulkPublishImages,
  deleteImage,
  reorderImages,
  updateImage,
} from "@/server/actions/gallery";
import type {
  EventCategoryRow,
  EventImageRow,
  EventRow,
} from "@/types/database";

function GalleryItemCard({
  image,
  events,
  categories,
  selected,
  disabled,
  onToggleSelect,
  onPatch,
  onDeleteRequest,
}: {
  image: EventImageRow;
  events: Array<Pick<EventRow, "id" | "title">>;
  categories: Array<Pick<EventCategoryRow, "id" | "name">>;
  selected: boolean;
  disabled?: boolean;
  onToggleSelect: (id: string) => void;
  onPatch: (
    id: string,
    patch: {
      caption?: string;
      event_id?: string | null;
      category_id?: string | null;
      is_published?: boolean;
    }
  ) => void;
  onDeleteRequest: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: image.id, disabled });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [caption, setCaption] = React.useState(image.caption || "");

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-2xl border border-sage/40 bg-white overflow-hidden shadow-sm flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-paper">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={publicImageUrl(image.thumb_path || image.storage_path)}
          alt={image.alt_text || image.caption || "Gallery photo"}
          className="h-full w-full object-cover"
          loading="lazy"
        />

        <div className="absolute top-2 left-2 flex items-center gap-1.5">
          {!disabled ? (
            <>
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelect(image.id)}
                aria-label="Select photo"
                className="h-4 w-4 rounded border-sage bg-white text-forest cursor-pointer"
              />
              <button
                type="button"
                {...attributes}
                {...listeners}
                aria-label="Drag to reorder"
                className="rounded-lg bg-white/90 p-1.5 text-charcoal shadow cursor-grab active:cursor-grabbing"
              >
                <GripVertical className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>

        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          <Badge tone={image.is_published ? "sage" : "neutral"}>
            {image.is_published ? "Published" : "Draft"}
          </Badge>
          {!disabled ? (
            <button
              type="button"
              onClick={() => onDeleteRequest(image.id)}
              aria-label="Delete photo"
              className="rounded-lg bg-white/90 p-1.5 text-red-700 shadow hover:bg-white cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="p-3.5 space-y-2.5 text-xs">
        <Input
          disabled={disabled}
          value={caption}
          placeholder="Caption..."
          onChange={(e) => setCaption(e.target.value)}
          onBlur={() => {
            if (caption !== image.caption) {
              onPatch(image.id, { caption });
            }
          }}
        />
        <Select
          disabled={disabled}
          value={image.event_id || ""}
          onChange={(e) =>
            onPatch(image.id, { event_id: e.target.value || null })
          }
        >
          <option value="">No event linked</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </Select>
        <Select
          disabled={disabled}
          value={image.category_id || ""}
          onChange={(e) =>
            onPatch(image.id, { category_id: e.target.value || null })
          }
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <label className="inline-flex items-center gap-2 font-medium text-charcoal cursor-pointer pt-1">
          <input
            type="checkbox"
            disabled={disabled}
            checked={image.is_published}
            onChange={(e) =>
              onPatch(image.id, { is_published: e.target.checked })
            }
            className="h-4 w-4 rounded border-sage text-forest"
          />
          <span>Published</span>
        </label>
      </div>
    </div>
  );
}

export function GalleryManagerClient({
  initialImages,
  events,
  categories,
  disabled,
}: {
  initialImages: EventImageRow[];
  events: Array<Pick<EventRow, "id" | "title">>;
  categories: Array<Pick<EventCategoryRow, "id" | "name">>;
  disabled?: boolean;
}) {
  const [images, setImages] = React.useState(initialImages);
  const [eventFilter, setEventFilter] = React.useState("all");
  const [catFilter, setCatFilter] = React.useState("all");
  const [pubFilter, setPubFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  const [uploadEventId, setUploadEventId] = React.useState("");
  const [uploadCatId, setUploadCatId] = React.useState("");
  const [uploadPublished, setUploadPublished] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState("");

  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const sensors = useSensors(useSensor(PointerSensor));

  const filtered = React.useMemo(() => {
    return images.filter((img) => {
      if (eventFilter !== "all" && img.event_id !== eventFilter) return false;
      if (catFilter !== "all" && img.category_id !== catFilter) return false;
      if (pubFilter === "published" && !img.is_published) return false;
      if (pubFilter === "draft" && img.is_published) return false;
      return true;
    });
  }, [images, eventFilter, catFilter, pubFilter]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    const list = Array.from(files);
    try {
      for (let i = 0; i < list.length; i += 1) {
        setProgress(`Uploading ${i + 1} of ${list.length}...`);
        const res = await uploadSingleImage(list[i], {
          purpose: "gallery",
          eventId: uploadEventId || null,
          categoryId: uploadCatId || null,
          isPublished: uploadPublished,
        });
        if (res.image) {
          setImages((prev) => [res.image!, ...prev]);
        }
      }
      toast.success(`Uploaded ${list.length} photo(s).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setProgress("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handlePatch(
    id: string,
    patch: {
      caption?: string;
      event_id?: string | null;
      category_id?: string | null;
      is_published?: boolean;
    }
  ) {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, ...patch } : img))
    );
    const res = await updateImage(id, patch);
    if (res.ok) {
      toast.success("Updated.");
    } else {
      toast.error(res.message);
    }
  }

  async function handleBulk(isPublished: boolean) {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const res = await bulkPublishImages(ids, isPublished);
    if (res.ok) {
      setImages((prev) =>
        prev.map((img) =>
          selectedIds.has(img.id) ? { ...img, is_published: isPublished } : img
        )
      );
      setSelectedIds(new Set());
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = images.findIndex((i) => i.id === active.id);
    const newIndex = images.findIndex((i) => i.id === over.id);
    const next = arrayMove(images, oldIndex, newIndex);
    setImages(next);
    const res = await reorderImages(next.map((i) => i.id));
    if (res.ok) toast.success("Order saved.");
    else toast.error(res.message);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await deleteImage(deleteId);
    setDeleting(false);
    if (res.ok) {
      setImages((prev) => prev.filter((i) => i.id !== deleteId));
      setDeleteId(null);
      toast.success("Photo deleted.");
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-forest-deep">
          Photo Gallery
        </h1>
        <p className="mt-1 text-sm text-muted">
          Upload photographs directly from your computer, associate them with
          events, and publish them to the public gallery.
        </p>
      </div>

      {/* Upload Dropzone */}
      {!disabled ? (
        <Card
          className="p-6 border-dashed border-2 border-sage/60 bg-paper/45"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-1">
              <h2 className="font-display text-lg font-semibold text-forest-deep">
                Upload Photographs
              </h2>
              <p className="text-xs text-muted">
                Drag and drop multiple images here, or click Browse. Each image
                is automatically resized and converted to WebP for fast loading.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                value={uploadEventId}
                onChange={(e) => setUploadEventId(e.target.value)}
              >
                <option value="">Link to Event (Optional)</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </Select>
              <Select
                value={uploadCatId}
                onChange={(e) => setUploadCatId(e.target.value)}
              >
                <option value="">Category (Optional)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-medium text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={uploadPublished}
                  onChange={(e) => setUploadPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-sage text-forest"
                />
                <span>Publish immediately to public gallery</span>
              </label>
            </div>

            <div className="lg:col-span-2 flex justify-end">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                disabled={uploading}
                onChange={(e) => handleFiles(e.target.files)}
              />
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full lg:w-auto"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{progress || "Browse"}</span>
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Filters & Bulk Actions */}
      <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <Select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
          >
            <option value="all">All Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </Select>
          <Select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            value={pubFilter}
            onChange={(e) => setPubFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft / Hidden</option>
          </Select>
        </div>

        {!disabled && selectedIds.size > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted">
              <CheckSquare className="inline h-3.5 w-3.5 mr-1" />
              {selectedIds.size} selected
            </span>
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleBulk(true)}
            >
              Publish
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulk(false)}
            >
              Unpublish
            </Button>
          </div>
        ) : null}
      </Card>

      {/* Grid */}
      {filtered.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filtered.map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filtered.map((img) => (
                <GalleryItemCard
                  key={img.id}
                  image={img}
                  events={events}
                  categories={categories}
                  selected={selectedIds.has(img.id)}
                  disabled={disabled}
                  onToggleSelect={(id) =>
                    setSelectedIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(id)) next.delete(id);
                      else next.add(id);
                      return next;
                    })
                  }
                  onPatch={handlePatch}
                  onDeleteRequest={setDeleteId}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <Card className="p-12 text-center text-sm text-muted">
          No photographs match the current filter.
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Photograph"
        message="This will permanently delete this image from the gallery and storage. Continue?"
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
