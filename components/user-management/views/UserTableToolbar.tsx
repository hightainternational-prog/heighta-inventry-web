"use client";

import React, { useState } from "react";

import { Search, Trash2, X, FileText, FileSpreadsheet } from "lucide-react";

import { cn } from "@/lib/utils";
import { AUTH_INPUT, BUTTON_STYLES } from "@/lib/constants/theme";
import { Input } from "@/components/ui/input";
import { BulkActionDropdown, type BulkActionItem } from "@/components/common/dropdowns/BulkActionDropdown";
import { ExportDropdown, type ExportItem } from "@/components/common/dropdowns/ExportDropdown";
import { FilterModalTrigger, FilterModal, type FilterSelections } from "@/components/common/filters/FilterModal";
import { DeleteConfirmationModal } from "@/components/common/DeleteConfirmationModal";

import { USER_FILTER_CATEGORIES } from "@/data/users";

// ===== TYPES =====

interface UserTableToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterSelections: FilterSelections;
  onFilterApply: (selections: FilterSelections) => void;
  selectedCount: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onDeleteSelected: () => void;
}

// ===== COMPONENT =====

export function UserTableToolbar({
  searchQuery,
  onSearchChange,
  filterSelections,
  onFilterApply,
  selectedCount,
  onSelectAll,
  onClearSelection,
  onDeleteSelected,
}: UserTableToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Check if any filters are active
  const hasActiveFilters = Object.values(filterSelections).some((v) =>
    Array.isArray(v) ? v.length > 0 : v && (v as { start: Date | null }).start !== null
  );

  // ── Bulk action items ──
  const bulkItems: BulkActionItem[] = [
    { key: "selectAll", label: "Select All", onClick: onSelectAll },
    { key: "clear", label: "Clear Selection", onClick: onClearSelection, disabled: selectedCount === 0 },
    {
      key: "delete",
      label: "Delete Selected",
      icon: Trash2,
      variant: "danger",
      disabled: selectedCount === 0,
      onClick: () => setDeleteOpen(true),
    },
  ];

  // ── Export items ──
  const exportItems: ExportItem[] = [
    { key: "csv", label: "Export as CSV", icon: FileSpreadsheet, onClick: () => {} },
    { key: "pdf", label: "Export as PDF", icon: FileText, onClick: () => {} },
  ];

  // ── Clear all filters ──
  const handleClearFilters = () => {
    onFilterApply({});
    onSearchChange("");
  };

  return (
    <>
      {/* ================================================================ */}
      {/*  DESKTOP (lg+)                                                    */}
      {/* ================================================================ */}
      <div className="hidden lg:flex lg:items-center lg:justify-between lg:gap-4">
        {/* Left: Bulk Action + Search */}
        <div className="flex items-center gap-3">
          <BulkActionDropdown items={bulkItems} />

          <div className="relative w-[280px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#90A1B9]" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={cn(AUTH_INPUT.base, AUTH_INPUT.placeholder, "pl-9")}
            />
          </div>
        </div>

        {/* Right: Filter + Export + Clear */}
        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className={cn(BUTTON_STYLES.ghost.sm, "gap-1")}
            >
              <X className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}

          <FilterModalTrigger onClick={() => setFilterOpen(true)} />
          <ExportDropdown items={exportItems} />
        </div>
      </div>

      {/* ================================================================ */}
      {/*  TABLET (md only)                                                 */}
      {/* ================================================================ */}
      <div className="hidden md:flex md:flex-col md:gap-3 lg:hidden">
        {/* Row 1: Bulk Action + Filter + Export */}
        <div className="flex items-center justify-between gap-3">
          <BulkActionDropdown items={bulkItems} />
          <div className="flex items-center gap-2">
            <FilterModalTrigger onClick={() => setFilterOpen(true)} />
            <ExportDropdown items={exportItems} />
          </div>
        </div>

        {/* Row 2: Search + Clear Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#90A1B9]" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={cn(AUTH_INPUT.base, AUTH_INPUT.placeholder, "pl-9")}
            />
          </div>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className={cn(BUTTON_STYLES.ghost.sm, "gap-1 shrink-0")}
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/*  MOBILE (<md)                                                     */}
      {/* ================================================================ */}
      <div className="flex flex-col gap-3 md:hidden">
        {/* Row 1: Search (full width) */}
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#90A1B9]" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className={cn(AUTH_INPUT.base, AUTH_INPUT.placeholder, "pl-9")}
          />
        </div>

        {/* Row 2: Bulk + Filter + Export */}
        <div className="flex items-center justify-between gap-2">
          <BulkActionDropdown items={bulkItems} />
          <div className="flex items-center gap-2">
            <FilterModalTrigger onClick={() => setFilterOpen(true)} iconOnly />
            <ExportDropdown items={exportItems} label="" />
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className={cn(BUTTON_STYLES.ghost.sm, "px-2")}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/*  MODALS                                                           */}
      {/* ================================================================ */}
      <FilterModal
        open={filterOpen}
        onOpenChange={setFilterOpen}
        categories={USER_FILTER_CATEGORIES}
        onApply={onFilterApply}
        initialSelections={filterSelections}
      />

      <DeleteConfirmationModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          onDeleteSelected();
        }}
        title={`Delete ${selectedCount} selected user(s)?`}
        description="This will permanently remove the selected users and all associated data. This action cannot be undone."
      />
    </>
  );
}
