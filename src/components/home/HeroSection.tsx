"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import { publicImageUrl } from "@/lib/utils/images";
import type { SiteSettingsMap } from "@/types/database";

export function HeroSection({ hero }: { hero: SiteSettingsMap["hero"] }) {
  const bgSrc = publicImageUrl(hero.image, PLACEHOLDER_IMAGES.hero);

  return (
    <section className="relative overflow-hidden bg-forest-deep text-ivory">
      {/* Full-width background photograph/illustration with subtle dark-forest overlay */}
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bgSrc}
          alt={hero.imageAlt || "Roots to Wings Club community gathering"}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-forest-deep/90 via-forest-deep/75 to-forest-deep/45"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-28 sm:pt-28 sm:pb-36 lg:pt-32 lg:pb-40">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0.9, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-ivory/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sage-soft"
          >
            {hero.eyebrow || "Roots to Wings Club"}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0.92, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] text-ivory"
          >
            {hero.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0.92, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-lg sm:text-xl leading-relaxed text-ivory/95 max-w-xl"
          >
            {hero.subtext}
          </motion.p>

          <motion.div
            initial={{ opacity: 0.92, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <ButtonLink href="/events" variant="terracotta" size="lg">
              <span>{hero.primaryCtaLabel || "Explore Our Events"}</span>
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href="/about"
              variant="outline"
              size="lg"
              className="border-ivory/40 text-ivory hover:bg-white/10"
            >
              {hero.secondaryCtaLabel || "Discover Our Story"}
            </ButtonLink>
          </motion.div>
        </div>
      </div>

      {/* Organic curved transition into ivory */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 sm:h-14 w-full preserve-3d"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44C320 82 720 0 1120 34C1260 46 1370 54 1440 48V72H0V44Z"
            fill="#FAF7F0"
          />
        </svg>
      </div>
    </section>
  );
}
