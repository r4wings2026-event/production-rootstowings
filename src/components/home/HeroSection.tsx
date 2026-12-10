import { ButtonLink } from "@/components/ui/Button";
import { publicImageUrl } from "@/lib/utils/images";
import type { SiteSettingsMap } from "@/types/database";

export function HeroSection({ hero }: { hero: SiteSettingsMap["hero"] }) {
  const isStandIn = !hero.image || hero.image.includes("/placeholders/");
  const image = isStandIn ? "/images/community/photo-8284b1bcd0-1920.jpg" : publicImageUrl(hero.image);
  return (
    <section className="welcome">
      <div className="welcome-inner">
        <div className="welcome-copy">
          <h1>{hero.headline}</h1>
          <p>{hero.subtext}</p>
          <div className="welcome-actions">
            <ButtonLink href="/events" size="lg">{hero.primaryCtaLabel || "Explore Our Events"}</ButtonLink>
            <ButtonLink href="/about" variant="ghost" size="lg">{hero.secondaryCtaLabel || "Discover Our Story"}</ButtonLink>
          </div>
        </div>
        <figure className="welcome-figure">
          <div className="welcome-image" data-slot="hero" data-alt="A candid moment between generations at a club gathering">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={isStandIn ? "Children resting their hands on their grandmother’s hand" : hero.imageAlt || "A Roots to Wings community gathering"} fetchPriority="high" width={1920} height={1799} />
          </div>
          <figcaption><span>Rooted in care.</span><span>Growing in connection.</span></figcaption>
        </figure>
      </div>
    </section>
  );
}
