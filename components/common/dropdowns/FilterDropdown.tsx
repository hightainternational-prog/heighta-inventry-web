"use client";

import React from "react";

import type { LucideIcon } from "lucide-react";
import { Filter } from "lucide-react";

import { cn } from "@/lib/utils";
import { BUTTON_STYLES } from "@/lib/constants/theme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const buttonTextStyles = "text-[14px] font-semibold leading-[20px] text-[#0F172B] dark:text-slate-200";

export interface FilterCategory {
  key: string;
  label: string;
  icon?: LucideIcon;
  items: FilterItem[];
}

export interface FilterItem {
  key: string;
  label: string;
}

interface FilterDropdownProps {
  categories: FilterCategory[];
  onFilterSelect?: (categoryKey: string, itemKey: string, itemLabel: string) => void;
  className?: string;
  iconOnly?: boolean;
  label?: string;
}

export function FilterDropdown({
  categories,
  onFilterSelect,
  className,
  iconOnly = false,
  label = "Filter Option",
}: FilterDropdownProps) {
  const handleFilterSelect = (categoryKey: string, item: FilterItem) => {
    onFilterSelect?.(categoryKey, item.key, item.label);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            BUTTON_STYLES.secondary.md,
            iconOnly ? "px-3" : "whitespace-nowrap",
            buttonTextStyles,
            className
          )}
        >
          <Filter className="h-4 w-4" />
          {!iconOnly && label}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[180px]">
        {categories.map((category) => {

          return (
            <DropdownMenuSub key={category.key}>
              <DropdownMenuSubTrigger className="cursor-pointer focus:bg-[var(--brand-primary-light)] data-[state=open]:bg-[var(--brand-primary-light)]">
                {category.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-[140px]">
                {category.items.map((item) => (
                  <DropdownMenuItem
                    key={item.key}
                    onClick={() => handleFilterSelect(category.key, item)}
                    className="cursor-pointer focus:bg-[var(--brand-primary-light)]"
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
