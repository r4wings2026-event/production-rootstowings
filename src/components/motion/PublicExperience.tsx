"use client";

import { Stack } from "@astryxdesign/core/Stack";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { motionSystem as M } from "@/lib/motion/system";

export function PublicExperience({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    let disposed = false;
    let destroy: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const element = root.current;
      const media = gsap.matchMedia();
      const context = gsap.context(() => {
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const hero = element.querySelector<HTMLElement>(".c-hero");
          if (hero) {
            hero.dataset.timeline = "running";
            gsap.timeline({ defaults: { ease: M.ease }, onComplete: () => { hero.dataset.timeline = "complete"; } })
              .fromTo(".c-head-word", { yPercent: 105 }, { yPercent: 0, duration: 0.65, stagger: 0.035 }, 0)
              .fromTo(".c-hero-photo-frame", { y: 12 }, { y: 0, duration: 0.65 }, 0.1);
          }
          // Each element has a single animation owner. Motion owns gallery figures.
          gsap.utils.toArray<HTMLElement>("[data-c-reveal]").filter(item => item.tagName !== "FIGURE").forEach(item => {
            gsap.fromTo(item, { y: 12 }, { y: 0, duration: 0.5, ease: M.ease,
              scrollTrigger: { trigger: item, start: "top 94%", once: true },
            });
          });
        });
      }, element);
      destroy = () => { media.revert(); context.revert(); };
      ScrollTrigger.refresh();
    }).catch(() => { /* The document remains visible and naturally scrollable. */ });
    return () => { disposed = true; destroy?.(); };
  }, [pathname]);
  return <Theme theme={themes[defaultThemeSlug]} mode="light"><Stack gap={0} ref={root} className="public-experience min-h-screen flex flex-col bg-ivory text-charcoal">{children}</Stack></Theme>;
}
