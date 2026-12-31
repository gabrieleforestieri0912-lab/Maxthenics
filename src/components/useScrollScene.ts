"use client";

import { useEffect, useRef, useState } from "react";
import type { Build } from "../lib/scrollScene";

interface Options {
  /** Prima e ultima tappa: lo scroll dentro la sezione va dall'una all'altra */
  from: number;
  to: number;
  /** Stabile: useCallback o funzione di modulo */
  load: () => Promise<Build>;
  /** Muove il testo: riceve la stessa tappa che sta disegnando la scena. `false` quando la scena non si vede */
  paint: (t: number) => boolean;
}

/** Le scene si preparano una alla volta e subito, non quando si arriva: costruirle durante lo scroll lo bloccherebbe. */
let queue: Promise<unknown> = Promise.resolve();

/** Collega una sezione alta a una scena 3D. Il testo segue `paint` anche se il 3D non parte. */
export function useScrollScene({ from, to, load, paint }: Options) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const el = section.current;
    const target = canvas.current;
    if (!el || !target) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let scene: { wake: () => void; dispose: () => void } | undefined;

    const progress = () => {
      const rect = el.getBoundingClientRect();
      const f = Math.min(Math.max(-rect.top / Math.max(rect.height - window.innerHeight, 1), 0), 1);
      const t = from + f * (to - from);
      return reducedMotion ? Math.round(t) : t;
    };
    const onScroll = () => {
      if (scene) scene.wake();
      else paint(progress());
    };
    const start = () => {
      queue = queue.then(mount);
    };
    const mount = () => {
      if (disposed) return;
      return Promise.all([import("../lib/scrollScene"), load(), document.fonts.ready])
        .then(([{ mountScrollScene }, build]) => (disposed ? undefined : mountScrollScene(target, { build, progress, onFrame: paint, reducedMotion })))
        .then((mounted) => {
          if (!mounted) return;
          if (disposed) return mounted.dispose();
          scene = mounted;
          scene.wake();
          setState("ready");
        })
        .catch(() => !disposed && setState("failed"));
    };
    // Prima il testo, poi il 3D: su un telefono lento la scena bloccherebbe il primo disegno della pagina
    const whenIdle = () => (window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 300));
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    paint(progress());
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      disposed = true;
      window.removeEventListener("load", whenIdle);
      window.removeEventListener("scroll", onScroll);
      scene?.dispose();
    };
  }, [from, to, load, paint]);

  /** Chi usa la tastiera arriva su un link non ancora comparso: la pagina scorre fino alla sua tappa. */
  const reveal = (t: number) => {
    const el = section.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const goal = top + ((el.offsetHeight - window.innerHeight) * (t - from)) / (to - from);
    if (Math.abs(goal - window.scrollY) > window.innerHeight * 0.25) window.scrollTo({ top: goal });
  };

  return { section, canvas, state, reveal };
}

/** Quanto si vede il testo di una tappa: 1 quando ci sei, 0 a meta' strada. `reach` e' la distanza a cui sparisce. */
export function presence(distance: number, hold: number, reach: number) {
  const f = Math.min(Math.max((reach - Math.abs(distance)) / (reach - hold), 0), 1);
  return f * f * (3 - 2 * f);
}
