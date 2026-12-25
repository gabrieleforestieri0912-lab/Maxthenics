import React from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Nota breve sotto la descrizione, per esempio un conteggio */
  aside?: React.ReactNode;
  className?: string;
  id?: string;
}

export default function SectionHeading({ eyebrow, title, description, aside, className = "", id }: SectionHeadingProps) {
  return (
    <div id={id} className={`flex scroll-mt-24 flex-col gap-4 ${className}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="page-title max-w-3xl">{title}</h2>
      {description && <p className="body-copy max-w-2xl">{description}</p>}
      {aside && <div className="meta-mono">{aside}</div>}
    </div>
  );
}
