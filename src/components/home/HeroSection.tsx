import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
/* Hallmark · waive 26b · hero has navigation links only · links do not support disabled states */
import { publicImageUrl } from "@/lib/utils/images";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EXPERIENCE_IMAGES, experienceSrcSet } from "@/lib/experience-images";
import type { SiteSettingsMap } from "@/types/database";

export function HeroSection({ hero }: { hero: SiteSettingsMap["hero"] }) {
  const standIn = !hero.image || hero.image.includes("/placeholders/");
  const image = standIn ? EXPERIENCE_IMAGES.community.src : publicImageUrl(hero.image);
  const comma = hero.headline.indexOf(",");
  const lead = comma > -1 ? hero.headline.slice(0, comma + 1) : hero.headline;
  const rest = comma > -1 ? hero.headline.slice(comma + 1).trim() : "";
  return <section className="c-hero welcome" aria-label="Welcome to Roots to Wings Club">
    <Stack gap={0} className="c-hero-inner">
      <Stack gap={0} className="c-hero-copy">
        <h1 className="c-headline" aria-label={hero.headline}>
          <Text type="inherit" color="inherit" className="c-headline-lead" aria-hidden="true">{lead.split(" ").map((word,index)=><Text type="inherit" color="inherit" className="c-word-mask" key={`${word}-${index}`}><Text type="inherit" color="inherit" className="c-head-word">{word}</Text></Text>)}</Text>
          {rest ? <Text type="inherit" color="inherit" className="c-headline-rest" aria-hidden="true">{rest.split(" ").map((word,index)=><Text type="inherit" color="inherit" className="c-word-mask" key={`${word}-${index}`}><Text type="inherit" color="inherit" className="c-head-word">{word}&nbsp;</Text></Text>)}</Text> : null}
        </h1>
        <p className="c-hero-intro">{hero.subtext}</p>
        <Stack direction="horizontal" gap={4} wrap="wrap" align="center" className="c-hero-actions"><Link href="/events" className="c-button"><Text type="inherit" color="inherit">{hero.primaryCtaLabel || "Explore Our Events"}</Text><ArrowUpRight aria-hidden="true" className="c-button-arrow"/></Link><a className="c-story-link" href="/about">{hero.secondaryCtaLabel || "Discover Our Story"}</a></Stack>
      </Stack>
      <figure className="c-hero-photo">
        <Stack gap={0} className="c-hero-photo-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} srcSet={standIn ? experienceSrcSet(image) : undefined} sizes="(max-width:899px) 90vw, 44vw" alt={standIn ? EXPERIENCE_IMAGES.community.alt : hero.imageAlt || "A community gathering"} width={1600} height={1067} fetchPriority="high"/>
        </Stack>
        <figcaption>Shared tables. All generations.</figcaption>
      </figure>
      <a href="#our-roots" className="c-scroll-cue"><Text type="inherit" color="inherit">Follow the roots</Text><Text type="inherit" color="inherit" className="c-scroll-line" aria-hidden="true">{null}</Text></a>
    </Stack>
  </section>;
}
