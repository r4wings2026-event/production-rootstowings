"use client";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { publicImageUrl } from "@/lib/utils/images";
import { BotanicalFigure } from "@/components/brand/BotanicalFigure";
import { AUDIENCE_IMAGES, experienceSrcSet } from "@/lib/experience-images";
import type { EventCategoryRow } from "@/types/database";

export function AudiencesSection({ categories }: { categories: EventCategoryRow[] }) {
  const [active, setActive] = useState(categories[0]?.id);
  const reduce = useReducedMotion();
  if (!categories.length) return null;
  const selected = categories.find(category => category.id === active) || categories[0];
  const realPhoto = selected.image_path && !selected.image_path.includes("/placeholders/");
  const photo = realPhoto ? { src: publicImageUrl(selected.image_path), alt: selected.name } : AUDIENCE_IMAGES[selected.slug];
  return <section className="c-audiences audience-section">
    <Stack direction="horizontal" gap={4} className="c-audience-header"><h2>Different chapters.<br/>One beautiful circle.</h2><p>Find the gatherings that feel like you.</p></Stack>
    <Stack gap={0} className="c-audience-layout">
      <Stack gap={0} className="c-audience-options" role="tablist" aria-label="Community audiences">{categories.map((category, index) => <button key={category.id} type="button" role="tab" id={`audience-${category.id}`} aria-selected={selected.id === category.id} aria-controls="audience-panel" tabIndex={selected.id === category.id ? 0 : -1} onClick={() => setActive(category.id)}
        onKeyDown={event => { let next = index; if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % categories.length; else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + categories.length) % categories.length; else if (event.key === "Home") next = 0; else if (event.key === "End") next = categories.length - 1; else return; event.preventDefault(); setActive(categories[next].id); document.getElementById(`audience-${categories[next].id}`)?.focus(); }}>
        <Text type="inherit" color="inherit" className="c-audience-position">{String(index + 1).padStart(2, "0")}</Text><Text type="inherit" color="inherit">{category.name}</Text><ArrowUpRight aria-hidden="true"/>
      </button>)}</Stack>
      <Stack gap={0} id="audience-panel" className="c-audience-panel" role="tabpanel" aria-labelledby={`audience-${selected.id}`} tabIndex={0}>
        <Stack gap={0} className="c-audience-picture">{photo ? <AnimatePresence initial={false} mode="wait"><motion.img key={selected.id} src={photo.src} srcSet={!realPhoto ? experienceSrcSet(photo.src) : undefined} sizes="(max-width:767px) 90vw, 44vw" alt={photo.alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.15 }} loading="lazy"/></AnimatePresence> : <BotanicalFigure/>}</Stack>
        <Stack gap={0} className="c-audience-description"><p>{selected.tagline}</p><h3>{selected.name}</h3><p>{selected.description}</p><Link href={`/events?category=${encodeURIComponent(selected.slug)}`} className="c-text-link">Explore events <ArrowUpRight aria-hidden="true"/></Link></Stack>
      </Stack>
    </Stack>
    <p className="c-audience-collaborate">Have another community in mind? <Link href="/contact">Reach out to collaborate with us</Link>.</p>
    <noscript><Stack gap={0} className="c-noscript-audiences">{categories.map(category => <p key={category.id}><Link href={`/events?category=${encodeURIComponent(category.slug)}`}>{category.name}</Link>: {category.description}</p>)}</Stack></noscript>
  </section>;
}
