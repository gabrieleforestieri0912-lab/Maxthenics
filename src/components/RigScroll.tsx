"use client";

import React, { useCallback, useRef } from "react";
import { presence, useScrollScene } from "./useScrollScene";

const loadRig = () => import("../lib/rigScene").then((m) => m.buildRig);

/** Dopo l'ultimo testo la camera continua e la scena si spegne nel nero, da cui nasce la sezione dopo. */
const EXIT = 0.7;

interface RigScrollProps {
  /** Un blocco di testo per ogni tappa intera di RIG_PATH, nello stesso ordine */
  blocks: React.ReactNode[];
  label: string;
}

/** Un volo solo dentro una palestra: i testi vengono incontro, passano accanto alla camera e svaniscono. */
export default function RigScroll({ blocks, label }: RigScrollProps) {
  const last = blocks.length - 1;
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const veil = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  const paint = useCallback((t: number) => {
    let most = 0;
    layers.current.forEach((el, i) => {
      if (!el) return;
      const d = i === 0 ? Math.max(t, 0) : t - i;
      const seen = presence(d, 0.2, 0.46);
      most = Math.max(most, seen);
      el.style.opacity = seen.toFixed(3);
      el.style.pointerEvents = seen > 0.5 ? "auto" : "none";
      // Fuori campo quando non si vede: cosi' la magnesite si stacca solo dalle parole presenti
      el.style.transform = seen ? `translate3d(${(-Math.max(d, 0) * 14).toFixed(2)}%, ${(-d * 12).toFixed(2)}svh, 0) scale(${(1 + d * 0.42).toFixed(4)})` : "translateY(120svh)";
    });
    if (shade.current) shade.current.style.opacity = most.toFixed(3);
    const dark = Math.min(Math.max((t - last - 0.22) / (EXIT - 0.26), 0), 1);
    if (veil.current) veil.current.style.opacity = dark.toFixed(3);
    return dark < 1;
  }, [last]);

  const { section, canvas, state, reveal } = useScrollScene({ from: 0, to: last + EXIT, load: loadRig, paint });

  return (
    <section ref={section} aria-label={label} className="relative" style={{ height: `${(last + EXIT) * 135 + 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-clip">
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
        <div ref={shade} aria-hidden className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/75 via-45% to-transparent to-70% lg:bg-linear-to-r lg:from-zinc-950/90 lg:via-zinc-950/60 lg:via-32% lg:to-58%" />
        <div ref={veil} aria-hidden className="absolute inset-0 bg-zinc-950 opacity-0" />
        {blocks.map((block, i) => (
          <div
            key={i}
            ref={(el) => { layers.current[i] = el; }}
            onFocus={(e) => e.target.matches(":focus-visible") && reveal(i)}
            className="pointer-events-none absolute inset-0 origin-[20%_60%] will-change-transform"
            style={i ? { opacity: 0, transform: "translateY(120svh)" } : undefined}
          >
            <div className="mx-auto flex h-full max-w-7xl items-end px-6 pb-10 lg:items-center lg:px-8 lg:pb-0">
              <div className="w-full lg:w-[42%]">{block}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
