"use client";

import React from "react";

import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { BUTTON_STYLES } from "@/lib/constants/theme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const buttonTextStyles = "text-[14px] font-semibold leading-[20px] text-[#0F172B] dark:text-slate-200";

export interface BulkActionItem {
  key: string;
  label: string;
  icon?: LucideIcon;
  variant?: "default" | "danger";
  disabled?: boolean;
  onClick?: () => void;
}

interface BulkActionDropdownProps {
  items: BulkActionItem[];
  className?: string;
  iconOnly?: boolean;
  triggerIcon?: LucideIcon;
  label?: string;
}

export function BulkActionDropdown({
  items,
  className,
  iconOnly = false,
  triggerIcon: TriggerIcon,
  label = "Bulk Action",
}: BulkActionDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            BUTTON_STYLES.outline.md,
            iconOnly ? "px-3" : "min-w-[120px] justify-between",
            buttonTextStyles,
            className
          )}
        >
          {iconOnly && TriggerIcon ? (
            <TriggerIcon className="h-4 w-4 text-[#0F172B]" />
          ) : (
            <>
              {label}
              <ChevronDown className="h-4 w-4 text-[#45556C]" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[160px]">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <DropdownMenuItem
              key={item.key}
              onClick={item.disabled ? undefined : item.onClick}
              disabled={item.disabled}
              className={cn(
                "cursor-pointer hover:bg-[var(--brand-primary-light)] focus:bg-[var(--brand-primary-light)]",
                item.variant === "danger" && "text-red-600 focus:text-red-600",
                item.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent focus:bg-transparent"
              )}
            >
              {Icon && <Icon className="mr-2 h-4 w-4" />}
              {item.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

