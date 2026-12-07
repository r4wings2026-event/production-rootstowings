import type { Metadata } from "next";
import { getSettings } from "@/lib/data/settings";
import { sanitizeEditorialHtml } from "@/lib/utils/sanitize";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Roots to Wings Club handles event registrations, contact messages, and subscriber privacy.",
};

export default async function PrivacyPage() {
  const settings = await getSettings();
  const cleanHtml = sanitizeEditorialHtml(settings.privacy.body);

  return (
    <section className="py-16 sm:py-24 bg-ivory">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
          Trust &amp; Care
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-forest-deep">
          {settings.privacy.title || "Privacy Policy"}
        </h1>
        {settings.privacy.lastUpdated ? (
          <p className="mt-3 text-sm text-muted">
            Last updated: {settings.privacy.lastUpdated}
          </p>
        ) : null}

        <div
          className="editorial-prose mt-10 rounded-3xl border border-sage/35 bg-white/80 p-7 sm:p-10 shadow-[var(--shadow-card)]"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      </div>
    </section>
  );
}
