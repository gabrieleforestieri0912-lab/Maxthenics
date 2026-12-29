"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { useChatContext, type Corner } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const BTN_SIZE = 56;
const GAP = 20;
/** Navbar (64px) piu' un po' d'aria: negli angoli alti la chat sta sotto il menu. */
const TOP_GAP = 76;

/** Distanza dal bordo di cio' che si apre accanto al bottone. */
export const besideToggle = (corner: Corner) => (corner.startsWith("bottom") ? GAP : TOP_GAP) + BTN_SIZE + 8;

/** Angolo dello schermo; `offset` allontana dal bordo alto o basso. */
export function cornerStyle(corner: Corner, offset = corner.startsWith("bottom") ? GAP : TOP_GAP): React.CSSProperties {
  const [vertical, side] = corner.split("-");
  return { [vertical]: offset, [side]: GAP };
}

export default function ChatToggle() {
  const { isChatOpen, setIsChatOpen, chatCorner: corner, setChatCorner } = useChatContext();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const previewShown = useRef(false);

  // Un invito solo: uno che torna ogni mezzo minuto disturba chi legge
  useEffect(() => {
    if (isChatOpen || previewShown.current) return;
    const timer = setTimeout(() => {
      previewShown.current = true;
      setShowPreview(true);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isChatOpen]);

  useEffect(() => {
    if (!showPreview) return;
    const timer = setTimeout(() => setShowPreview(false), 4500);
    return () => clearTimeout(timer);
  }, [showPreview]);

  // Un solo tipo di evento per mouse, dito e penna
  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    moved.current = false;
    if (e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const x = e.clientX - start.current.x;
    const y = e.clientY - start.current.y;
    if (!moved.current && Math.hypot(x, y) < 6) return;
    moved.current = true;
    setDrag({ x, y });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (start.current && moved.current) {
      const vertical = e.clientY < window.innerHeight / 2 ? "top" : "bottom";
      setChatCorner(`${vertical}-${e.clientX < window.innerWidth / 2 ? "left" : "right"}`);
    }
    start.current = null;
    setDrag(null);
  };

  const handlePointerCancel = () => {
    start.current = null;
    setDrag(null);
  };

  // Il click arriva anche da tastiera; dopo un trascinamento va ignorato
  const handleClick = () => {
    if (moved.current) {
      moved.current = false;
      return;
    }
    setShowPreview(false);
    setIsChatOpen((open) => !open);
  };

  const isBottom = corner.startsWith("bottom");

  return (
    <>
      <AnimatePresence>
        {showPreview && !isChatOpen && !drag && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: isBottom ? 10 : -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: isBottom ? 10 : -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed z-50 max-w-[260px] rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm leading-snug text-zinc-700 shadow-lg dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"
            onClick={handleClick}
            style={cornerStyle(corner, besideToggle(corner))}
          >
            {user?.name
              ? t(`${user.name}, hai domande sul tuo allenamento?`, `${user.name}, any questions about your training?`)
              : t("Hai domande sul tuo allenamento? Chiedi a Sthenox", "Questions about your training? Ask Sthenox")}
          </motion.button>
        )}
      </AnimatePresence>

      <button
        id="chat-toggle"
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClick={handleClick}
        className="fixed z-50 flex touch-none select-none items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-[0_8px_30px_rgba(0,0,0,0.15)] transition-colors duration-300 ease-out hover:border-red-500/40 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] dark:hover:text-red-500 dark:focus-visible:ring-offset-zinc-950"
        style={{
          width: BTN_SIZE,
          height: BTN_SIZE,
          ...cornerStyle(corner),
          transform: drag ? `translate(${drag.x}px, ${drag.y}px)` : undefined,
          cursor: drag ? "grabbing" : undefined,
        }}
        aria-expanded={isChatOpen}
        aria-label={isChatOpen ? t("Chiudi chat", "Close chat") : t("Apri la chat con Sthenox", "Open the chat with Sthenox")}
      >
        {isChatOpen ? <X size={22} strokeWidth={2.25} aria-hidden /> : <MessageCircle size={22} aria-hidden />}
      </button>
    </>
  );
}
