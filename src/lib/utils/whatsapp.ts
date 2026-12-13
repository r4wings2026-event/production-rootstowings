/** Accept only a direct HTTPS WhatsApp group invitation, never a redirect or chat link. */
export function normalizeWhatsAppGroupUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const input = value.trim();
  if (!input || input.length > 500 || /\s/.test(input)) return null;
  try {
    const url = new URL(input);
    if (
      url.origin !== "https://chat.whatsapp.com" ||
      url.username || url.password || url.hash ||
      !/^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
    ) return null;
    return url.toString();
  } catch {
    return null;
  }
}
