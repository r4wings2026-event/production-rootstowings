import type { MetadataRoute } from "next";
import { getAllPublicEventSlugs } from "@/lib/data/events";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
      /\/+$/,
      ""
    );

  const staticRoutes = [
    "",
    "/about",
    "/events",
    "/impact",
    "/gallery",
    "/contact",
    "/privacy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const events = await getAllPublicEventSlugs();
  const eventRoutes = events.map((ev) => ({
    url: `${baseUrl}/events/${ev.slug}`,
    lastModified: ev.updated_at ? new Date(ev.updated_at) : new Date(),
  }));

  return [...staticRoutes, ...eventRoutes];
}
