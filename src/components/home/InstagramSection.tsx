import { ArrowUpRight } from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { ButtonLink } from "@/components/ui/Button";
import { LogoIcon } from "@/components/brand/Logo";
import { DEFAULT_INSTAGRAM_HANDLE, DEFAULT_INSTAGRAM_URL } from "@/lib/constants";
import type { InstagramFeedItem } from "@/lib/data/community";
import { publicImageUrl } from "@/lib/utils/images";
import { safeWebUrl } from "@/lib/utils/safe-url";
import type { SiteSettingsMap } from "@/types/database";

export function InstagramSection({
  items,
  settings,
}: {
  items: InstagramFeedItem[];
  settings: SiteSettingsMap;
}) {
  const profileUrl =
    safeWebUrl(settings.instagram.profileUrl) ||
    safeWebUrl(settings.social.instagram) ||
    DEFAULT_INSTAGRAM_URL;
  const handle =
    settings.instagram.handle ||
    settings.social.instagramHandle ||
    DEFAULT_INSTAGRAM_HANDLE;

  return (
    <section className="py-20 bg-paper/55 border-t border-sage/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
              {settings.instagram.heading}
            </h2>
            <p className="mt-2.5 text-base text-muted">
              {settings.instagram.subtext}
            </p>
          </div>
          <ButtonLink
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="md"
          >
            <InstagramIcon className="h-4 w-4 text-terracotta-deep" />
            <span>{handle}</span>
            <ArrowUpRight className="h-4 w-4" />
          </ButtonLink>
        </div>

        {items.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {items.map((item) => (
              <a
                key={item.id}
                href={safeWebUrl(item.permalink) || profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-sage/35 bg-white shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={publicImageUrl(item.imageUrl)}
                  alt={item.caption || "Roots to Wings Club on Instagram"}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="journal-row mt-10 border-t border-sage/40 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="instagram-identity flex min-w-0 items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-paper border border-sage/40">
                <LogoIcon size={40} />
              </div>
              <div className="min-w-0">
                <p className="break-words font-display text-xl font-semibold text-forest-deep">
                  {handle}
                </p>
                <p className="mt-1 text-sm text-muted max-w-md">
                  Follow Roots to Wings Club on Instagram for announcements,
                  behind-the-scenes craft, and community snapshots.
                </p>
              </div>
            </div>
            <ButtonLink
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="terracotta"
              size="md"
              className="shrink-0"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>Visit Instagram</span>
              <ArrowUpRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        )}
      </div>
    </section>
  );
}
