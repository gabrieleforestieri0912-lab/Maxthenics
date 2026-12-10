import React from "react";
import type { LucideIcon } from "lucide-react";

interface MetaPillProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

export default function MetaPill({ icon: Icon, label, value }: MetaPillProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-5 py-3 dark:border-white/10 dark:bg-zinc-900/40">
      <Icon size={18} className="text-red-500 shrink-0" aria-hidden />
      <div className="min-w-0">
        <span className="block meta-mono">{label}</span>
        <span className="block text-sm font-bold text-zinc-900 truncate dark:text-white">{value}</span>
      </div>
    </div>
  );
}