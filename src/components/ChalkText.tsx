"use client";

import { useEffect, useRef } from "react";

interface Grain { x: number; y: number; vx: number; vy: number; r: number; a: number; life: number; span: number; puff: boolean }

/** Spazio attorno alla parola in cui la polvere puo' volare, in multipli del corpo del testo. */
const ROOM = 1.4;
const MAX = 260;

/** Uno sbuffo sfumato, disegnato una volta sola. */
function softPuff() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "rgba(243,240,234,1)");
    fade.addColorStop(0.45, "rgba(243,240,234,0.4)");
    fade.addColorStop(1, "rgba(243,240,234,0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

/**
 * Una parola scritta con la magnesite: la grana e' in CSS (`chalk-ink`), la polvere in un canvas.
 * Si stacca quando la parola compare, quando si scorre e quando ci si passa sopra. Solo su fondo scuro.
 */
export default function ChalkText({ children }: { children: string }) {
  const word = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = word.current;
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!el || !cv || !g || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sprite = softPuff();
    let ink: [number, number][] = [];
    let room = 0;
    let grains: Grain[] = [];
    let frame = 0;
    let last = 0;
    let visible = false;
    let burst = false;
    let lastY = window.scrollY;

    /** Disegna la parola fuori schermo e tiene i punti che cadono dentro le lettere. */
    const measure = () => {
      const { offsetWidth: w, offsetHeight: h } = el;
      if (!w || !h) return;
      const style = getComputedStyle(el);
      const size = parseFloat(style.fontSize);
      const ratio = Math.min(window.devicePixelRatio, 2);
      room = size * ROOM;
      cv.width = (w + room * 2) * ratio;
      cv.height = (h + room * 2) * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      const off = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
      if (!off) return;
      off.font = `${style.fontWeight} expanded ${size}px ${style.fontFamily}`;
      off.textBaseline = "middle";
      off.fillText(children, 0, h / 2, w);
      const data = off.getImageData(0, 0, w, h).data;
      ink = [];
      for (let k = 0; k < 9000 && ink.length < 700; k++) {
        const x = Math.floor(Math.random() * w);
        const y = Math.floor(Math.random() * h);
        if (data[(y * w + x) * 4 + 3] > 120) ink.push([x, y]);
      }
    };

    const add = (count: number, push: number, near?: number) => {
      if (!ink.length) measure();
      const unit = room / ROOM / 60;
      for (let k = 0; k < count && ink.length && grains.length < MAX; k++) {
        const [x, y] = ink[Math.floor(Math.random() * ink.length)];
        if (near !== undefined && Math.abs(x - near) > room * 0.5) continue;
        const puff = Math.random() < 0.16;
        const span = puff ? 1.4 + Math.random() * 1.2 : 0.8 + Math.random() * 1.6;
        grains.push({
          x: x + room, y: y + room, vx: (Math.random() - 0.5) * 110 * unit, vy: (push * Math.random() * 90 - 26 + (Math.random() - 0.5) * 70) * unit,
          r: (puff ? 16 + Math.random() * 22 : 0.5 + Math.random() * 1.2) * unit, a: puff ? 0.13 : 0.9, life: span, span, puff,
        });
      }
      if (!frame && grains.length) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    };

    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = "#f3f0ea";
      grains = grains.filter((p) => (p.life -= dt) > 0);
      const drag = Math.exp(-2.2 * dt);
      for (const p of grains) {
        p.vx *= drag;
        p.vy = p.vy * drag + (room / ROOM) * 0.35 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const f = p.life / p.span;
        g.globalAlpha = p.a * Math.min(f * 1.5, 1) * Math.min((1 - f) * 10, 1);
        if (p.puff) {
          const r = p.r * (1.5 - f * 0.5);
          g.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
          continue;
        }
        // Granelli di un pixel: un quadratino e' identico a un cerchio e costa molto meno
        g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      g.globalAlpha = 1;
      frame = grains.length ? requestAnimationFrame(draw) : 0;
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !burst) {
          burst = true;
          document.fonts.ready.then(() => add(180, 0));
        }
      },
      { threshold: 0.8 }
    );
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      // La polvere resta indietro rispetto alla parola che si muove
      if (visible && Math.abs(dy) > 6) add(Math.min(Math.abs(dy) / 5, 14), Math.max(-1, Math.min(1, dy / 50)));
    };
    const onMove = (e: PointerEvent) => add(26, 0, e.clientX - el.getBoundingClientRect().left);
    const resize = new ResizeObserver(() => (ink = []));

    seen.observe(el);
    resize.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointermove", onMove);
    };
  }, [children]);

  return (
    <span ref={word} className="relative inline-block whitespace-nowrap">
      <span className="chalk-ink">{children}</span>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute" style={{ inset: `-${ROOM}em`, width: `calc(100% + ${ROOM * 2}em)`, height: `calc(100% + ${ROOM * 2}em)` }} />
    </span>
  );
}
