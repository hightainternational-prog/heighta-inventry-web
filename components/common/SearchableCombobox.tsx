"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";

import { Check, ChevronsUpDown, Plus, Search, X } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  sublabel?: string;
  keywords?: string;
  disabled?: boolean;
}

interface SearchableComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  allowClear?: boolean;
  className?: string;
  error?: boolean;
  onCreateNew?: (searchTerm: string) => void;
  createNewLabel?: string;
  onSearchChange?: (search: string) => void;
  isLoading?: boolean;
  disableClientFilter?: boolean;
}

export function SearchableCombobox({
  options,
  value,
  onChange,
  placeholder = "Select...",
  searchPlaceholder = "Type to search...",
  emptyText = "No matching options",
  disabled = false,
  allowClear = false,
  className,
  error = false,
  onCreateNew,
  createNewLabel = "+ Add new",
  onSearchChange,
  isLoading = false,
  disableClientFilter = false,
}: SearchableComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filtered = useMemo(() => {
    if (disableClientFilter) return options;

    const q = query.trim().toLowerCase();

    if (!q) return options;

    return options.filter((opt) => {
      const hay = `${opt.label} ${opt.sublabel || ""} ${opt.keywords || ""}`.toLowerCase();

      return hay.includes(q);
    });
  }, [options, query, disableClientFilter]);

  useEffect(() => {
    if (open) {
      setQuery("");
      onSearchChange?.("");
      setHighlightedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open, onSearchChange]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || !listRef.current) return;

    const item = listRef.current.querySelector<HTMLElement>(
      `[data-index="${highlightedIndex}"]`
    );

    item?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex, open]);

  const handleSelect = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filtered.length === 0 ? 0 : (prev + 1) % filtered.length
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filtered.length === 0
          ? 0
          : (prev - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[highlightedIndex];

      if (target && !target.disabled) {
        handleSelect(target);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          disabled={disabled}
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-[#E3E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-left text-sm transition-colors",
            "hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-[#C62828] focus:ring-[#C62828]",
            className
          )}
        >
          <span
            className={cn(
              "truncate",
              selectedOption
                ? "text-[#1A2233] dark:text-slate-100"
                : "text-slate-400"
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className="flex items-center gap-1 shrink-0">
            {allowClear && selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Clear selection"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronsUpDown className="h-4 w-4 text-slate-400" />
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[240px] p-0"
      >
        <div className="flex items-center border-b border-[#E3E8F0] dark:border-slate-800 px-3 py-2">
          <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              const next = e.target.value;

              setQuery(next);
              onSearchChange?.(next);
            }}
            onKeyDown={handleKeyDown}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-sm text-[#1A2233] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                onSearchChange?.("");
              }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div id={listboxId} role="listbox" ref={listRef} className="max-h-60 overflow-y-auto p-1">
          {isLoading ? (
            <div className="px-3 py-4 text-center text-xs text-slate-500">
              Searching...
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-500">
              {emptyText}
            </div>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={opt.value}
                  type="button"
                  data-index={idx}
                  disabled={opt.disabled}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => handleSelect(opt)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-sm transition-colors",
                    isHighlighted && "bg-[#EBF3FC] dark:bg-slate-800",
                    isSelected && "font-medium text-[var(--brand-primary)]",
                    opt.disabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {opt.sublabel}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {onCreateNew && (
          <div className="border-t border-[#E3E8F0] dark:border-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onCreateNew(query.trim());
              }}
              className="flex w-full items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:bg-[#EBF3FC] dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              {createNewLabel}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
