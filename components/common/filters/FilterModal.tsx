"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";

import { X, Plus, Filter } from "lucide-react";
import { format } from "date-fns";

import { cn } from "@/lib/utils";
import { BUTTON_STYLES } from "@/lib/constants/theme";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

import { FilterChip } from "./FilterChip";
import { DateRangeCalendar } from "./DateRangeCalendar";

// ===== TYPES =====

export interface FilterCategory {
  key: string;
  label: string;
  type: "chips" | "date" | "dateRange";
  items?: FilterItem[];
}

export interface FilterItem {
  key: string;
  label: string;
}

export interface FilterSelections {
  [categoryKey: string]: string[] | { start: Date | null; end: Date | null };
}

interface FilterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: FilterCategory[];
  onApply: (selections: FilterSelections) => void;
  className?: string;
  initialSelections?: FilterSelections;
}

// ===== COMPONENT =====

export function FilterModal({
  open,
  onOpenChange,
  categories,
  onApply,
  className,
  initialSelections = {},
}: FilterModalProps) {
  const [selections, setSelections] = useState<FilterSelections>(initialSelections);

  const [followUpDates, setFollowUpDates] = useState<{ start: Date | null; end: Date | null }>(
    (initialSelections["followUp"] as { start: Date | null; end: Date | null }) || {
      start: null,
      end: null,
    }
  );

  const [isFollowUpRange, setIsFollowUpRange] = useState(
    !!(initialSelections["followUp"] as { start: Date | null; end: Date | null })
  );

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSelections(initialSelections);
      const initialFollowUp = (initialSelections["followUp"] as { start: Date | null; end: Date | null }) || { start: null, end: null };

      setFollowUpDates(initialFollowUp);
      setIsFollowUpRange(!!initialSelections["followUp"]);
    }
  }, [open, initialSelections]);

  // Calculate dateSelection early to use in useMemo dependencies
  const dateSelection = useMemo(
    () => (selections["date"] as { start: Date | null; end: Date | null }) || { start: null, end: null },
    [selections]
  );

  // ===== DERIVED VALUES =====

  const selectedChips = useMemo(() => {
    const chips: { categoryKey: string; itemKey: string; label: string }[] = [];

    // Add chip selections
    Object.entries(selections).forEach(([categoryKey, value]) => {
      if (Array.isArray(value)) {
        value.forEach((itemKey) => {
          const category = categories.find((c) => c.key === categoryKey);
          const item = category?.items?.find((i) => i.key === itemKey);

          if (item) {
            chips.push({ categoryKey, itemKey, label: item.label });
          }
        });
      }

    });

    return chips;
  }, [selections, categories]);

  const totalSelectedCount = useMemo(() => {
    let count = selectedChips.length;

    // Count date selections
    if (dateSelection.start || dateSelection.end) {
      count += 1;
    }

    if (followUpDates.start || followUpDates.end) {
      count += 1;
    }

    return count;
  }, [selectedChips, dateSelection, followUpDates]);

  // ===== HANDLERS =====

  const handleChipToggle = useCallback((categoryKey: string, itemKey: string) => {
    setSelections((prev) => {
      const current = (prev[categoryKey] as string[]) || [];
      const isSelected = current.includes(itemKey);

      return {
        ...prev,
        [categoryKey]: isSelected
          ? current.filter((k) => k !== itemKey)
          : [...current, itemKey],
      };
    });
  }, []);

  const handleDateChange = useCallback((start: Date | null, end: Date | null) => {
    setSelections((prev) => ({
      ...prev,
      date: { start, end },
    }));
  }, []);

  const handleFollowUpDateChange = useCallback((start: Date | null, end: Date | null) => {
    setFollowUpDates({ start, end });
  }, []);

  const handleClearAll = useCallback(() => {
    setSelections({});
    setFollowUpDates({ start: null, end: null });
    setIsFollowUpRange(false);
    onApply({});
    onOpenChange(false);
  }, [onApply, onOpenChange]);

  const handleApply = useCallback(() => {
    const finalSelections = { ...selections };

    if (followUpDates.start || followUpDates.end) {
      finalSelections["followUp"] = followUpDates;
    }

    onApply(finalSelections);
    onOpenChange(false);
  }, [selections, followUpDates, onApply, onOpenChange]);

  const handleRemoveChip = useCallback((categoryKey: string, itemKey: string) => {
    setSelections((prev) => {
      const current = (prev[categoryKey] as string[]) || [];

      return {
        ...prev,
        [categoryKey]: current.filter((k) => k !== itemKey),
      };
    });
  }, []);

  // ===== RENDER =====

  const renderCategory = (category: FilterCategory) => {
    if (category.type === "dateRange" && category.key === "date") {
      return (
        <div key={category.key} className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold leading-5 text-[#0F172B] dark:text-slate-100">{category.label}</h3>
            <span className="text-sm italic font-normal leading-5 text-[#90A1B9] dark:text-slate-500">
              Today date: {format(new Date(), "dd/MM/yyyy")}
            </span>
          </div>
          <DateRangeCalendar
            startDate={dateSelection.start}
            endDate={dateSelection.end}
            onDateChange={handleDateChange}
          />
        </div>
      );
    }

    if (category.type === "dateRange" && category.key === "followUp") {
      return (
        <div key={category.key} className="space-y-3">
          <h3 className="text-sm font-semibold leading-5 text-[#0F172B] dark:text-slate-100">{category.label}</h3>
          <DateRangeCalendar
            startDate={followUpDates.start}
            endDate={followUpDates.end}
            onDateChange={handleFollowUpDateChange}
            mode={isFollowUpRange ? "range" : "single"}
          />
          <button
            type="button"
            onClick={() => setIsFollowUpRange(!isFollowUpRange)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] dark:border-slate-600 px-3 py-2 text-sm font-semibold text-[#0F172B] dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {isFollowUpRange ? "Add Single Date" : "Add Date Range"}
          </button>
        </div>
      );
    }

    if (category.type === "chips" && category.items) {
      const selectedItems = (selections[category.key] as string[]) || [];

      return (
        <div key={category.key} className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold leading-5 text-[#0F172B] dark:text-slate-100">{category.label}</h3>
          <div className="flex flex-wrap gap-2">
            {category.items.map((item) => (
              <FilterChip
                key={item.key}
                label={item.label}
                selected={selectedItems.includes(item.key)}
                onClick={() => handleChipToggle(category.key, item.key)}
              />
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  // Format date range for header chip
  const dateRangeLabel = useMemo(() => {
    if (dateSelection.start && dateSelection.end) {
      return `From ${format(dateSelection.start, "dd/MM/yyyy")} To ${format(dateSelection.end, "dd/MM/yyyy")}`;
    }

    if (dateSelection.start) {
      return `From ${format(dateSelection.start, "dd/MM/yyyy")}`;
    }

    return null;
  }, [dateSelection]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[90vh] w-full max-w-[720px] flex-col gap-4 overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 p-6 shadow-[0_4px_6px_-4px_rgba(16,24,40,0.10),0_10px_15px_-3px_rgba(0,0,0,0.10)] [&>button]:hidden",
          className
        )}
      >
        {/* ===== STATIC HEADER ===== */}
        <div className="flex flex-col gap-4">
          {/* Title */}
          <div className="flex items-center justify-between">
            <DialogTitle className="flex-1 text-lg font-semibold leading-[30px] text-[#0F172B] dark:text-slate-100">
              Filter Options
            </DialogTitle>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] dark:border-slate-600 bg-transparent shadow-[0_1px_2px_0_rgba(16,24,40,0.05)] transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4 text-[#64748B] dark:text-slate-400" />
            </button>
          </div>

          {/* Separator 12px below title */}
          <div className="border-b border-[#E2E8F0] dark:border-slate-700" />

          {/* Selected Count - 16px below separator */}
          {/* Selected Count - 16px below separator */}
          <div className="text-sm font-normal leading-5">
            <span className="text-[#90A1B9]">Selected </span>
            <span className="text-xs font-normal leading-4 text-[var(--brand-primary-hover)]">{totalSelectedCount}</span>
            <span className="text-[#90A1B9]">/8</span>
          </div>

          {/* Selected Filter Chips */}
          {(selectedChips.length > 0 || dateRangeLabel) && (
            <div className="flex flex-wrap items-center gap-2">
              {dateRangeLabel && (
                <span className="inline-flex items-center gap-1 rounded-[40px] bg-[#F1F5F9] dark:bg-slate-800 px-3 py-1 shadow-[0_1px_2px_0_rgba(16,24,40,0.05)]">
                  <span className="text-xs font-semibold leading-4 text-[#90A1B9] dark:text-slate-500">From</span>
                  <span className="text-sm font-medium leading-5 text-black dark:text-slate-200">
                    {dateSelection.start ? format(dateSelection.start, "dd/MM/yyyy") : ""}
                  </span>
                  <span className="text-xs font-semibold leading-4 text-[#90A1B9] dark:text-slate-500">To</span>
                  <span className="text-sm font-medium leading-5 text-black dark:text-slate-200">
                    {dateSelection.end ? format(dateSelection.end, "dd/MM/yyyy") : ""}
                  </span>
                </span>
              )}
              {selectedChips.map((chip) => (
                <span
                  key={`${chip.categoryKey}-${chip.itemKey}`}
                  className="inline-flex items-center gap-1 rounded-[40px] bg-[#F1F5F9] dark:bg-slate-800 px-3 py-1 text-sm font-medium leading-5 text-black dark:text-slate-200 shadow-[0_1px_2px_0_rgba(16,24,40,0.05)]"
                >
                  {chip.label}
                  <button
                    type="button"
                    onClick={() => handleRemoveChip(chip.categoryKey, chip.itemKey)}
                    className="ml-0.5 text-[#64748B] hover:text-[#0F172B]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Separator 8px below chips */}
          <div className="border-b border-[#CAD5E2] dark:border-slate-700" />
        </div>

        {/* ===== SCROLLABLE BODY ===== */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-4">
            {categories.map(renderCategory)}
          </div>
        </div>

        {/* ===== STATIC FOOTER ===== */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] dark:border-slate-700 pt-4">
          <button
            type="button"
            onClick={handleClearAll}
            className={cn(BUTTON_STYLES.secondary.md, "text-sm font-semibold text-[#0F172B] dark:text-slate-200")}
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={totalSelectedCount === 0}
            className={cn(BUTTON_STYLES.primary.md, "text-sm font-semibold text-white")}
          >
            Show Results
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== TRIGGER BUTTON =====

interface FilterModalTriggerProps {
  onClick: () => void;
  iconOnly?: boolean;
  label?: string;
  className?: string;
}

export function FilterModalTrigger({
  onClick,
  iconOnly = false,
  label = "Filter Option",
  className,
}: FilterModalTriggerProps) {
  const buttonTextStyles = "text-[14px] font-semibold leading-[20px] text-[#0F172B] dark:text-slate-200";

  return (
    <button
      type="button"
      onClick={onClick}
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
  );
}
