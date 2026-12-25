"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Track } from "../lib/skillScene";

interface SkillScrollProps {
  track: Track;
  /** Un blocco di testo per ogni posa dell'animazione, nello stesso ordine */
  blocks: React.ReactNode[];
  /** Nomi brevi delle pose, per la riga in basso */
  steps: string[];
  figureSide?: "left" | "right";
  /** Immagine al posto della scena quando WebGL non parte */
  fallback: string;
  id?: string;
  label: string;
}

/** Il testo scorre normalmente; dietro, una figura 3D passa da una posa all'altra seguendo lo scroll. */
export default function SkillScroll({ track, blocks, steps, figureSide = "right", fallback, id, label }: SkillScrollProps) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const last = blocks.length - 1;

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
      if (bar.current) bar.current.style.transform = `scaleX(${p / last})`;
      scene?.wake();
    };
    const start = () => {
      if (disposed) return;
      import("../lib/skillScene")
        .then(({ mountSkillScene }) =>
          mountSkillScene(target, {
            track,
            side: figureSide,
            progress,
            reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          })
        )
        .then((mounted) => {
          if (disposed) return mounted.dispose();
          scene = mounted;
          setState("ready");
        })
        .catch(() => !disposed && setState("failed"));
    };
    // Prima il testo, poi il 3D: su un telefono lento la scena bloccherebbe il primo disegno della pagina
    const whenIdle = () => (window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 300));
    // Three.js e il modello si scaricano solo quando la sezione sta per comparire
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
  }, [track, figureSide, last]);

  return (
    <section ref={section} id={id} aria-label={label} className="dark relative bg-zinc-950 text-zinc-200 scroll-mt-0">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        {state === "failed" && (
          <Image src={fallback} alt="" width={1280} height={960} className={`absolute top-1/2 hidden w-1/2 -translate-y-1/2 rounded-2xl lg:block ${figureSide === "right" ? "right-8" : "left-8"}`} />
        )}
        <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
        <div className="absolute inset-x-6 bottom-6 mx-auto hidden max-w-7xl lg:block">
          <div className="h-px bg-white/15">
            <div ref={bar} className="h-px origin-left bg-red-500" style={{ transform: "scaleX(0)" }} />
          </div>
          <ol className="mt-3 flex justify-between text-[13px]">
            {steps.map((name, i) => (
              <li key={name} className={`transition-smooth ${i === step ? "text-white" : "text-zinc-500"}`}>{name}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="relative -mt-[100svh]">
        {blocks.map((block, i) => (
          <div key={i} className={`mx-auto flex min-h-svh max-w-7xl items-end px-4 pb-8 sm:px-6 lg:items-center lg:px-8 lg:pb-0 ${figureSide === "left" ? "lg:justify-end" : ""}`}>
            <div className="w-full rounded-2xl bg-zinc-950/85 p-5 lg:w-[42%] lg:rounded-none lg:bg-transparent lg:p-0">{block}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
