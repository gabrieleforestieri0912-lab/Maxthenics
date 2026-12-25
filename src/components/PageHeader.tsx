import React from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
}

export default function PageHeader({ eyebrow, title, description, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 pt-8">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="page-title max-w-4xl">{title}</h1>
      {description && <p className="body-copy max-w-2xl">{description}</p>}
      {children && <div className="flex flex-wrap items-center gap-3 pt-2">{children}</div>}
    </header>
  );
}
