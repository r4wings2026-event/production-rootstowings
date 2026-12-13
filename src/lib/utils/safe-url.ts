/** Only ordinary web links are allowed in editor-configurable destinations. */
export function safeWebUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/** Restrict post-login redirects strictly to internal /admin dashboard paths. */
export function safeAdminNextPath(value: string | null | undefined): string {
  const candidate = value?.trim() || "";
  if (!candidate || /[\u0000-\u001f\\]/.test(candidate)) return "/admin";
  if (candidate !== "/admin" && !candidate.startsWith("/admin/")) return "/admin";
  if (candidate === "/admin/login" || candidate.startsWith("/admin/login?") || candidate.startsWith("/admin/login/")) {
    return "/admin";
  }
  return candidate;
}

/** Strip PostgREST logic-tree and wildcard delimiters from free-text event search queries. */
export function sanitizePostgrestSearchTerm(value: string | null | undefined): string {
  if (!value) return "";
  return value.trim().replace(/[%_,()"\\]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}
