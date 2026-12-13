"use client";

// Focused adaptation of React Bits SplitText (David H.); GSAP owns these words only.
// Upstream: https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/TextAnimations/SplitText
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText as GSAPSplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionSystem as M } from "@/lib/motion/system";

export function SplitText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(GSAPSplitText, ScrollTrigger);
    const split = new GSAPSplitText(ref.current, { type: "words", mask: "words", wordsClass: "rb-word" });
    const animation = gsap.fromTo(split.words, { yPercent: 105 }, { yPercent: 0, duration: M.reveal, stagger: M.stagger, ease: M.ease,
      scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
    });
    return () => { animation.scrollTrigger?.kill(); animation.kill(); split.revert(); };
  }, { scope: ref, dependencies: [text] });
  return <span ref={ref} className="react-bits-split">{text}</span>;
}
