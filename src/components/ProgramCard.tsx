"use client";

import React from "react";
import Image from "next/image";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ShoppingCart } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { localizeProgram, type ProgramDataItem } from "../data/programs";
import { PAYMENTS_ENABLED } from "../config/beta";

interface ProgramCardProps {
  program: ProgramDataItem;
  owned?: boolean;
  isInCart?: boolean;
  /** Senza `onToggle` la card mostra solo il collegamento al programma */
  onToggle?: (program: ProgramDataItem) => void;
  className?: string;
}

export default function ProgramCard({ program, owned = false, isInCart = false, onToggle, className = "" }: ProgramCardProps) {
  const { locale, t } = useLanguage();
  const display = localizeProgram(program, locale);
  const isFree = program.price === 0;
  const canBuy = !isFree && !owned && PAYMENTS_ENABLED && onToggle;
  const price = isFree ? t("Gratis", "Free") : owned ? t("È tuo", "Yours") : PAYMENTS_ENABLED ? `€${program.price}` : t("In arrivo", "Coming soon");

  return (
    <article className={`card card-hover group relative flex h-full flex-col overflow-hidden ${className}`}>
      <div className="relative aspect-4/3 overflow-hidden">
        <Image
          src={program.image}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex grow flex-col p-5">
        <p className="meta-mono">
          {display.localizedLevel}, {display.localizedDuration.toLowerCase()}
        </p>
        <h3 className="mt-1.5 text-lg font-semibold leading-snug text-zinc-900 dark:text-white">
          {/* Il link copre tutta la card; il bottone del carrello sta sopra */}
          <Link to={owned && !isFree ? `/program/${program.id}/content` : `/program/${program.id}`} className="after:absolute after:inset-0">
            {display.localizedTitle}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{display.localizedDescription}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-xl font-semibold tabular-nums text-zinc-900 dark:text-white">{price}</span>
          {canBuy ? (
            <button
              onClick={() => onToggle(program)}
              aria-pressed={isInCart}
              aria-label={
                isInCart
                  ? t(`Rimuovi ${display.localizedTitle} dal carrello`, `Remove ${display.localizedTitle} from cart`)
                  : t(`Aggiungi ${display.localizedTitle} al carrello`, `Add ${display.localizedTitle} to cart`)
              }
              className={`relative z-10 h-11 px-4 text-sm ${isInCart ? "btn-primary" : "btn-secondary"}`}
            >
              {isInCart ? <Check size={16} aria-hidden /> : <ShoppingCart size={16} aria-hidden />}
              {isInCart ? t("Nel carrello", "In cart") : t("Aggiungi", "Add")}
            </button>
          ) : (
            <ArrowRight size={18} className="text-zinc-500 transition-smooth group-hover:translate-x-1 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white" aria-hidden />
          )}
        </div>
      </div>
    </article>
  );
}
