"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useId, useState } from "react";
import { LogoIcon } from "./Logo";

/** The club's original mark, enhanced rather than replaced with a stock figure. */
export function CommunityEmblem() {
  const [unfurled, setUnfurled] = useState(false);
  const description = useId();
  const reduceMotion = useReducedMotion();
  const tilt = useMotionValue(0);
  const rotate = useSpring(tilt, { stiffness: 140, damping: 24 });
  return (
    <div className="community-emblem-wrap">
      <motion.button
        type="button"
        className={`community-emblem brand-logo${unfurled ? " is-unfurled" : ""}`}
        style={{ rotate: reduceMotion ? 0 : rotate }}
        aria-label="Unfurl the roots-and-wings emblem"
        aria-describedby={description}
        aria-pressed={unfurled}
        onClick={() => setUnfurled((value) => !value)}
        onPointerMove={(event) => {
          if (reduceMotion || event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          tilt.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 6);
        }}
        onPointerLeave={() => tilt.set(0)}
        onBlur={() => tilt.set(0)}
      ><LogoIcon size={144} /></motion.button>
      <p id={description}>Rooted in care. Room to grow.</p>
    </div>
  );
}
