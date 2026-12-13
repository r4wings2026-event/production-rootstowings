"use client";

import { useEffect, useRef } from "react";

/** One scroll treatment; never pins, hides content, or changes native scrolling. */
export function CommunityScroll({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-width: 1024px)");
    if (!media.matches) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed || !scope.current) return;
      const root = scope.current;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.matchMedia();
      context.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        gsap.fromTo(root.querySelectorAll(".audience-title"),
          { x: -10 },
          { x: 0, ease: "none", stagger: 0.04, scrollTrigger: {
            trigger: root, start: "top 85%", end: "bottom 75%", scrub: 0.5,
          } }
        );
        const line = root.querySelector(".community-thread");
        if (line) gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: {
          trigger: root, start: "top 85%", end: "bottom 75%", scrub: true,
        } });
      });
      cleanup = () => context.revert();
    }).catch(() => { /* The static index is complete without the enhancement. */ });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <div ref={scope} className="community-scroll"><span className="community-thread" aria-hidden="true" />{children}</div>;
}
