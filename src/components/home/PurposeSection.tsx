import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { EXPERIENCE_IMAGES, experienceSrcSet } from "@/lib/experience-images";
import { publicImageUrl } from "@/lib/utils/images";
import type { SiteSettingsMap } from "@/types/database";

export function PurposeSection({ purpose }: { purpose: SiteSettingsMap["purpose"] }) {
  const chapters = [
    { title: "Strong roots", body: purpose.body, image: EXPERIENCE_IMAGES.seniors },
    { title: "Meaningful connections", body: purpose.pillars?.find(p => /connect/i.test(p.title))?.description || purpose.pillars?.[2]?.description || purpose.body, image: EXPERIENCE_IMAGES.community },
    { title: "Growing together", body: purpose.pillars?.[0]?.description || purpose.body, image: EXPERIENCE_IMAGES.children },
    { title: "Spreading our wings", body: purpose.pillars?.[1]?.description || purpose.body, image: EXPERIENCE_IMAGES.families },
  ];
  const customImage = purpose.image && !purpose.image.includes("/placeholders/") ? publicImageUrl(purpose.image) : null;
  return <section id="our-roots" className="c-story purpose-section" aria-label={purpose.headline}>
    <Stack gap={0} className="c-story-inner">
      <Stack direction="horizontal" gap={4} className="c-story-heading"><h2>{purpose.headline}</h2><Text type="inherit" color="inherit" className="c-story-note">A story of belonging.</Text></Stack>
      <Stack gap={0} className="c-story-chapters">{chapters.map((chapter, index) => {
        const src = index === 0 && customImage ? customImage : chapter.image.src;
        return <article className="c-story-row" key={chapter.title} data-c-reveal>
          <figure className="c-chapter-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} srcSet={src.startsWith("/images/experiences/") ? experienceSrcSet(src) : undefined} sizes="(max-width:767px) 90vw, 44vw" alt={index === 0 && customImage ? "Community activity" : chapter.image.alt} width={1600} height={1067} loading="lazy"/>
          </figure>
          <Stack gap={0} className="c-chapter-copy"><p className="c-chapter-number" aria-label={`Chapter ${index + 1}`}>{String(index + 1).padStart(2, "0")}</p><h3>{chapter.title}</h3><p>{chapter.body}</p></Stack>
        </article>;
      })}</Stack>
    </Stack>
  </section>;
}
