"use client";

import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

export function MagneticLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 22 }), sy = useSpring(y, { stiffness: 240, damping: 22 });
  return <motion.span className="magnetic-wrap" style={{ x: reduce ? 0 : sx, y: reduce ? 0 : sy }}
    onPointerMove={(event) => { if (reduce || event.pointerType !== "mouse") return; const r = event.currentTarget.getBoundingClientRect(); x.set((event.clientX-r.left-r.width/2)*0.12); y.set((event.clientY-r.top-r.height/2)*0.16); }}
    onPointerLeave={() => { x.set(0); y.set(0); }}>
    <Link href={href} className={`c-button ${className}`}>{children}<span aria-hidden="true" className="c-button-arrow">↗</span></Link>
  </motion.span>;
}
