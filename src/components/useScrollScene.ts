"use client";

import { useEffect, useRef, useState } from "react";
import type { Build } from "../lib/scrollScene";

/**
 * Collega una sezione alta a una scena 3D: lo scroll dentro la sezione diventa una tappa da 0 a `last`.
 * `load` deve essere stabile (useCallback o funzione di modulo).
 */
export function useScrollScene(last: number, load: () => Promise<Build>) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const el = section.current;
    const target = canvas.current;
    if (!el || !target) return;
    let disposed = false;
    let scene: { wake: () => void; dispose: () => void } | undefined;

    const progress = () => {
      const rect = el.getBoundingClientRect();
      return Math.min(Math.max((-rect.top / Math.max(rect.height - window.innerHeight, 1)) * last, 0), last);
    };
    const onScroll = () => {
      const p = progress();
      setStep(Math.round(p));
      // 0 su una tappa, 1 a meta' strada: le ombre dietro al testo si tolgono quando il testo non c'e'
      el.style.setProperty("--between", (Math.abs(p - Math.round(p)) * 2).toFixed(3));
      if (bar.current) bar.current.style.transform = `scaleX(${p / last})`;
      scene?.wake();
    };
    const start = () => {
      if (disposed) return;
      Promise.all([import("../lib/scrollScene"), load(), document.fonts.ready])
        .then(([{ mountScrollScene }, build]) => {
          if (disposed) return;
          return mountScrollScene(target, { build, progress, reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
        })
        .then((mounted) => {
          if (!mounted) return;
          if (disposed) return mounted.dispose();
          scene = mounted;
          setState("ready");
        })
        .catch(() => !disposed && setState("failed"));
    };
    // Prima il testo, poi il 3D: su un telefono lento la scena bloccherebbe il primo disegno della pagina
    const whenIdle = () => (window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 300));
    // Three.js si scarica solo quando la sezione sta per comparire
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        if (document.readyState === "complete") whenIdle();
        else window.addEventListener("load", whenIdle, { once: true });
      },
      { rootMargin: "60% 0px" }
    );
    near.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      disposed = true;
      near.disconnect();
      window.removeEventListener("load", whenIdle);
      window.removeEventListener("scroll", onScroll);
      scene?.dispose();
    };
  }, [last, load]);

  return { section, canvas, bar, step, state };
}
