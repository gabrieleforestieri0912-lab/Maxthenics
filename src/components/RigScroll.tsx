"use client";

import React from "react";
import { useScrollScene } from "./useScrollScene";

const loadRig = () => import("../lib/rigScene").then((m) => m.buildRig);

interface RigScrollProps {
  /** Un blocco di testo per ogni tappa intera di RIG_PATH, nello stesso ordine */
  blocks: React.ReactNode[];
  /** Nomi brevi degli attrezzi, per la riga in basso */
  steps: string[];
  label: string;
}

/** Il testo scorre normalmente; dietro, la camera attraversa una struttura di allenamento. Fra un testo e l'altro resta solo il volo. */
export default function RigScroll({ blocks, steps, label }: RigScrollProps) {
  const { section, canvas, bar, step, state } = useScrollScene(blocks.length - 1, loadRig);

  return (
    <section ref={section} aria-label={label} className="dark relative bg-zinc-950 text-zinc-200">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/80 via-45% to-transparent to-65% lg:bg-linear-to-r lg:from-zinc-950/90 lg:via-zinc-950/60 lg:via-35% lg:to-60%" style={{ opacity: "calc(1 - 0.8 * var(--between, 0))" }} />
        <div className="absolute inset-x-6 bottom-6 mx-auto hidden max-w-7xl lg:block">
          <div className="h-px bg-white/15">
            <div ref={bar} className="h-px origin-left bg-red-500" style={{ transform: "scaleX(0)" }} />
          </div>
          <ol className="mt-3 flex justify-between text-[13px]">
            {steps.map((name, i) => (
              <li key={name} className={`transition-smooth ${i === step ? "text-white" : "text-zinc-400"}`}>{name}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="relative -mt-[100svh] space-y-[40svh]">
        {blocks.map((block, i) => (
          <div key={i} className="mx-auto flex min-h-svh max-w-7xl items-end px-6 pb-10 lg:items-center lg:px-8 lg:pb-0">
            <div className="w-full lg:w-[42%]">{block}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
