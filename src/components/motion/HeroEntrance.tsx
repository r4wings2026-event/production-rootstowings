"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

export function HeroEntrance({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion || !scope.current) return;
    const animation = animate(scope.current, { opacity: [0.88, 1], y: [10, 0] }, {
      duration: 0.6, ease: [0.22, 1, 0.36, 1],
    });
    return () => animation.stop();
  }, [reduceMotion]);
  return <div ref={scope} className="welcome-copy">{children}</div>;
}
