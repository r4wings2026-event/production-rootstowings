import sharp from "sharp";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const formats = new Set(["jpeg", "png", "webp", "avif", "heif"]);
const mimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const allowedPurposes = new Set(["gallery", "event", "cover", "cms", "testimonial", "settings", "category", "instagram"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface ParsedUploadMetadata {
  purpose: "gallery" | "event" | "cover" | "cms" | "testimonial" | "settings" | "category" | "instagram";
  eventId: string | null;
  categoryId: string | null;
  caption: string;
  altText: string;
  isPublished: boolean;
}

/** Validate upload metadata and prevent storage-key path traversal via eventId/categoryId. */
export function parseUploadMetadata(formData: FormData): ParsedUploadMetadata {
  const rawPurpose = String(formData.get("purpose") || "gallery").trim();
  if (!allowedPurposes.has(rawPurpose)) {
    throw new Error("Invalid upload purpose.");
  }
  const eventIdRaw = formData.get("eventId");
  const eventId = typeof eventIdRaw === "string" && eventIdRaw.trim() ? eventIdRaw.trim() : null;
  if (eventId && !uuidPattern.test(eventId)) {
    throw new Error("Invalid event identifier.");
  }
  const categoryIdRaw = formData.get("categoryId");
  const categoryId = typeof categoryIdRaw === "string" && categoryIdRaw.trim() ? categoryIdRaw.trim() : null;
  if (categoryId && !uuidPattern.test(categoryId)) {
    throw new Error("Invalid category identifier.");
  }
  const caption = String(formData.get("caption") || "").trim().slice(0, 500);
  const altText = String(formData.get("altText") || "").trim().slice(0, 240);
  const isPublished = String(formData.get("isPublished") || "false") === "true";

  return {
    purpose: rawPurpose as ParsedUploadMetadata["purpose"],
    eventId,
    categoryId,
    caption,
    altText,
    isPublished,
  };
}

/** Decode the bytes, not only the browser-supplied content type. */
export async function inspectUploadImage(buffer: Buffer, mime: string) {
  if (!mimeTypes.has(mime) || !buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Upload a JPEG, PNG, WebP or AVIF image smaller than 10MB.");
  }
  try {
    const metadata = await sharp(buffer, { limitInputPixels: 40_000_000 }).metadata();
    if (!metadata.format || !formats.has(metadata.format) || !metadata.width || !metadata.height || (metadata.pages || 1) > 1) {
      throw new Error("Invalid image.");
    }
    return metadata;
  } catch {
    throw new Error("This file is not a supported, valid image. Please choose a different photograph.");
  }
}
