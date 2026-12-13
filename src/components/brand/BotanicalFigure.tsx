"use client";

import { useEffect, useRef } from "react";
import { LogoIcon } from "./Logo";

type FigureHandle = { set: (value: number) => void; destroy: () => void };
type Definition = { mount: (parts: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string | null } }, value: number) => FigureHandle };
declare global { interface Window { HL?: { inject: (root: Document) => void; mk: (tag: string, attrs: Record<string,string>, parent: Element) => SVGSVGElement; setReducedMotion: (on: boolean) => void }; hairline?: (figure: Definition) => void; rootsFigure?: Definition } }

let figureLibrary: Promise<Definition> | undefined;
function loadFigure() {
  return figureLibrary ??= (async () => {
    const script = (src: string) => new Promise<void>((resolve, reject) => {
      const element = document.createElement("script");
      element.src = src;
      element.onload = () => resolve();
      element.onerror = () => reject(new Error(`Unable to load ${src}`));
      document.head.append(element);
    });
    if (!window.HL) await script("/vendor/hairline/kernel.js");
    if (!window.rootsFigure) {
      window.hairline = (definition) => { window.rootsFigure = definition; };
      await script("/brand/roots-figure.js");
    }
    if (!window.rootsFigure) throw new Error("Botanical figure did not register");
    return window.rootsFigure;
  })().catch((error: unknown) => { figureLibrary = undefined; throw error; });
}

export function BotanicalFigure({ className = "" }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void loadFigure().then((definition) => {
    if (disposed || !stage.current || !window.HL) return;
    const host = stage.current, engine = window.HL;
    engine.inject(document);
    host.setAttribute("data-hairline", "roots-wings");
    const svg = engine.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, host);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    engine.setReducedMotion(media.matches);
    const handle = definition.mount({stage: host, svg, read: {textContent: "rest"}}, 7);
    host.dataset.figure = "ready";
    const reduced = () => engine.setReducedMotion(media.matches);
    media.addEventListener("change", reduced);
    const intersection = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { host.classList.add("is-grown"); handle.set(12); } }, { threshold: 0.3 });
    intersection.observe(host);
    cleanup = () => { intersection.disconnect(); media.removeEventListener("change", reduced); handle.destroy(); svg.remove(); delete host.dataset.figure; host.classList.remove("is-grown"); host.removeAttribute("data-hairline"); };
    }).catch(() => { /* The brand illustration remains visible if loading fails. */ });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <div className={`botanical-figure ${className}`}>
    <div ref={stage} className="botanical-stage" tabIndex={0} role="img" aria-label="Interactive roots and wing branches. Move your pointer or use left and right arrow keys.">
      <div className="botanical-fallback"><LogoIcon size={240}/></div>
    </div>
    <div className="botanical-controls"><button type="button" onClick={() => stage.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }))}>Roots</button><button type="button" onClick={() => stage.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }))}>Wings</button></div>
  </div>;
}
