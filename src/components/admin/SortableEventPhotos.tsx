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
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { uploadSingleImage } from "@/components/admin/ImageUploader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/FormInputs";
import { publicImageUrl } from "@/lib/utils/images";
import {
  deleteImage,
  reorderImages,
  updateImage,
} from "@/server/actions/gallery";
import type { EventImageRow } from "@/types/database";

function SortablePhotoCard({
  image,
  disabled,
  onPatch,
  onDeleteRequest,
}: {
  image: EventImageRow;
  disabled?: boolean;
  onPatch: (
    id: string,
    patch: { caption?: string; alt_text?: string; is_published?: boolean }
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
  const [altText, setAltText] = React.useState(image.alt_text || "");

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
          alt={image.alt_text || image.caption || "Event photo"}
          className="h-full w-full object-cover"
        />
        {!disabled ? (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
            className="absolute top-2 left-2 rounded-lg bg-white/90 p-1.5 text-charcoal shadow cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : null}

        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          <Badge tone={image.is_published ? "sage" : "neutral"}>
            {image.is_published ? "Published" : "Hidden"}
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

      <div className="p-3.5 space-y-2.5">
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
        <Input
          disabled={disabled}
          value={altText}
          placeholder="Alt text..."
          onChange={(e) => setAltText(e.target.value)}
          onBlur={() => {
            if (altText !== image.alt_text) {
              onPatch(image.id, { alt_text: altText });
            }
          }}
        />
        <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal cursor-pointer">
          <input
            type="checkbox"
            disabled={disabled}
            checked={image.is_published}
            onChange={(e) =>
              onPatch(image.id, { is_published: e.target.checked })
            }
            className="h-4 w-4 rounded border-sage text-forest"
          />
          <span>Published in gallery</span>
        </label>
      </div>
    </div>
  );
}

export function SortableEventPhotos({
  eventId,
  categoryId,
  initialImages,
  disabled,
}: {
  eventId: string;
  categoryId: string | null;
  initialImages: EventImageRow[];
  disabled?: boolean;
}) {
  const [images, setImages] = React.useState<EventImageRow[]>(initialImages);
  const [uploading, setUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState("");
  const [dragging, setDragging] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const sensors = useSensors(useSensor(PointerSensor));

  async function handleFiles(files: FileList | null) {
    if (disabled || uploading || !files || files.length === 0) return;
    setUploading(true);
    const list = Array.from(files);
    try {
      for (let i = 0; i < list.length; i += 1) {
        setUploadProgress(`Uploading ${i + 1} of ${list.length}...`);
        const res = await uploadSingleImage(list[i], {
          purpose: "event",
          eventId,
          categoryId,
          isPublished: true,
        });
        if (res.image) {
          setImages((prev) => [...prev, res.image!]);
        }
      }
      toast.success(`Uploaded ${list.length} photo(s).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setUploadProgress("");
      if (fileInputRef.current) fileInputRef.current.value = "";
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
    if (res.ok) {
      toast.success("Photo order saved.");
    } else {
      toast.error(res.message);
    }
  }

  async function handlePatch(
    id: string,
    patch: { caption?: string; alt_text?: string; is_published?: boolean }
  ) {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, ...patch } : img))
    );
    const res = await updateImage(id, patch);
    if (!res.ok) {
      toast.error(res.message);
    } else {
      toast.success("Photo updated.");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await deleteImage(deleteId);
    setDeleting(false);
    if (res.ok) {
      setImages((prev) => prev.filter((i) => i.id !== deleteId));
      toast.success("Photo deleted.");
      setDeleteId(null);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <div
        className={`upload-dropzone flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-dashed border-sage bg-paper/50 p-6 ${dragging ? "is-dragging" : ""}`}
        aria-busy={uploading}
        onDragOver={(e) => { e.preventDefault(); if (!disabled && !uploading) setDragging(true); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false); }}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
      >
        <div>
          <h3 className="font-display text-lg font-semibold text-forest-deep">
            Event Photographs
          </h3>
          <p className="text-xs text-muted mt-1">
            Drop photos here or choose files, then drag to reorder and add captions. Published
            photos appear on the public gallery and completed event page.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            disabled={disabled || uploading}
            onChange={(e) => handleFiles(e.target.files)}
          />
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={disabled || uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploadProgress || "Upload Photos"}</span>
          </Button>
        </div>
      </div>
      {uploading ? <p role="status" className="text-sm text-muted">{uploadProgress}</p> : null}

      {images.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={images.map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {images.map((img) => (
                <SortablePhotoCard
                  key={img.id}
                  image={img}
                  disabled={disabled}
                  onPatch={handlePatch}
                  onDeleteRequest={setDeleteId}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="text-sm text-muted text-center py-8">
          No photos attached to this event yet.
        </p>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Photograph"
        message="This will permanently remove this photograph from the event and storage. Continue?"
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
