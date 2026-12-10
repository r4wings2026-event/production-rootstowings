"use client";

import * as React from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { downscaleImageFile } from "@/lib/utils/client-image";
import { publicImageUrl } from "@/lib/utils/images";
import type { EventImageRow } from "@/types/database";

export async function uploadSingleImage(
  file: File,
  options: {
    purpose: "gallery" | "event" | "cover" | "testimonial" | "settings" | "category" | "instagram";
    eventId?: string | null;
    categoryId?: string | null;
    caption?: string;
    altText?: string;
    isPublished?: boolean;
  }
): Promise<{
  storagePath: string;
  thumbPath: string;
  image?: EventImageRow;
}> {
  const scaled = await downscaleImageFile(file, 2560);
  const fd = new FormData();
  fd.append("file", scaled);
  fd.append("purpose", options.purpose);
  if (options.eventId) fd.append("eventId", options.eventId);
  if (options.categoryId) fd.append("categoryId", options.categoryId);
  if (options.caption) fd.append("caption", options.caption);
  if (options.altText) fd.append("altText", options.altText);
  if (options.isPublished !== undefined) {
    fd.append("isPublished", String(options.isPublished));
  }

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: fd,
  });

  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    storagePath?: string;
    thumbPath?: string;
    image?: EventImageRow;
  };

  if (!res.ok || !json.ok || !json.storagePath) {
    throw new Error(json.error || "Upload failed.");
  }

  return {
    storagePath: json.storagePath,
    thumbPath: json.thumbPath || json.storagePath,
    image: json.image,
  };
}

export function SingleImageUploader({
  value,
  onChange,
  purpose = "cover",
  eventId,
  disabled,
  label = "Upload Image",
}: {
  value: string | null | undefined;
  onChange: (path: string | null) => void;
  purpose?: "cover" | "testimonial" | "settings" | "category" | "instagram";
  eventId?: string | null;
  disabled?: boolean;
  label?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [uploadError, setUploadError] = React.useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleFile(file);
  }

  async function handleFile(file: File) {
    if (disabled || uploading) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setUploadError("Choose a JPEG, PNG, WebP, or AVIF image.");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const result = await uploadSingleImage(file, {
        purpose,
        eventId,
      });
      onChange(result.storagePath);
      toast.success("Image uploaded and optimized.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      setUploadError(message);
      toast.error(message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const previewUrl = value ? publicImageUrl(value) : "";

  return (
    <div
      className={dragging ? "upload-dropzone is-dragging space-y-3" : "upload-dropzone space-y-3"}
      aria-busy={uploading}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && !uploading) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) void handleFile(file);
      }}
    >
      {previewUrl ? (
        <div className="relative overflow-hidden rounded-2xl border border-sage/40 bg-paper aspect-[16/10]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Uploaded preview"
            className="h-full w-full object-cover"
          />
          {!disabled ? (
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Remove image"
              className="absolute top-2.5 right-2.5 rounded-full bg-white/90 p-2 text-red-700 shadow-sm hover:bg-white cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sage bg-paper/50 px-4 py-8 text-center">
          <ImagePlus className="h-8 w-8 text-muted" />
          <p className="mt-2 text-xs text-muted">
            Drop a photograph here, or choose a file below.
            JPEG, PNG, WebP, or AVIF (auto-optimized)
          </p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        disabled={disabled || uploading}
        onChange={handleFileChange}
      />

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-forest/35 bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-paper transition-colors cursor-pointer disabled:opacity-50"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        <span>{uploading ? "Uploading..." : previewUrl ? "Replace Image" : label}</span>
      </button>
      {uploading ? <p role="status" className="text-sm text-muted">Optimizing and uploading your photograph…</p> : null}
      {uploadError ? <p role="alert" className="text-sm text-red-700">{uploadError}</p> : null}
    </div>
  );
}
