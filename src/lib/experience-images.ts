/** Licensed illustrative activity photography; never used as club-event evidence. */
export const EXPERIENCE_IMAGES = {
  community: { src: "/images/experiences/community-table-1600.webp", alt: "Grandparents serving a shared outdoor meal with children and family" },
  children: { src: "/images/experiences/kids-workshop-1600.webp", alt: "Children making colourful paper crafts together at an activity table" },
  seniors: { src: "/images/experiences/grandparents-games-1600.webp", alt: "Older adults enjoying an outdoor board game together" },
  mothers: { src: "/images/experiences/mothers-circle-1600.webp", alt: "Expecting mothers participating in a group movement session" },
  families: { src: "/images/experiences/family-picnic-1600.webp", alt: "A family sharing music and conversation at an outdoor picnic" },
} as const;

export const AUDIENCE_IMAGES: Record<string, { src: string; alt: string }> = {
  "little-explorers": EXPERIENCE_IMAGES.children,
  "growing-together": EXPERIENCE_IMAGES.mothers,
  "golden-moments": EXPERIENCE_IMAGES.seniors,
  "together-as-one": EXPERIENCE_IMAGES.families,
};

export function experienceSrcSet(src: string) {
  return `${src.replace("-1600.webp", "-800.webp")} 800w, ${src} 1600w`;
}
