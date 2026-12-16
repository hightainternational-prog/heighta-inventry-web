import React from "react";

import type { RecordStatus } from "@/types/inventory";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: RecordStatus | string;
  className?: string;
}

const STATUS_STYLE_MAP: Record<string, string> = {
  active: "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  inactive: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  cancelled: "bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2] dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
};

const DOT_STYLE_MAP: Record<string, string> = {
  active: "bg-[#2E7D32] dark:bg-emerald-400",
  inactive: "bg-[#64748B] dark:bg-slate-400",
  cancelled: "bg-[#C62828] dark:bg-red-400",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  const badgeStyle = STATUS_STYLE_MAP[normalized] || STATUS_STYLE_MAP.inactive;
  const dotStyle = DOT_STYLE_MAP[normalized] || DOT_STYLE_MAP.inactive;
  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-4 whitespace-nowrap",
        badgeStyle,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dotStyle)} />
      {label}
    </span>
  );
}
