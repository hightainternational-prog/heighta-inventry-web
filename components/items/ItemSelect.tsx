"use client";

import React, { useEffect, useMemo, useState } from "react";

import {
  SearchableCombobox,
  type ComboboxOption,
} from "@/components/common/SearchableCombobox";
import { useItem, useItemsPage } from "@/hooks/api/useInventory";
import type { Uom } from "@/types/common";
import type { Item } from "@/types/inventory";

export interface ItemSelectProps {
  value?: string;
  onChange: (itemId: string, item?: Item) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  allowClear?: boolean;
  error?: boolean;
  className?: string;
  isLoose?: boolean;
  chemicalId?: string;
  uom?: Uom;
  excludeIds?: string[];
}

function toItemOption(item: Item): ComboboxOption {
  const packInfo = item.isLoose
    ? "Loose"
    : item.packSize !== null && item.packUnit
      ? `Pack: ${item.packSize} ${item.packUnit}`
      : "Packed";

  const chemInfo = item.chemicalName ? ` • ${item.chemicalName}` : "";

  return {
    value: item.id,
    label: `${item.code} — ${item.name}`,
    sublabel: `UOM: ${item.uom} • ${packInfo}${chemInfo}`,
    keywords: `${item.code} ${item.name} ${item.uom} ${item.chemicalName || ""}`,
  };
}

export function ItemSelect({
  value,
  onChange,
  placeholder = "Select item...",
  searchPlaceholder = "Search by code or name...",
  emptyText = "No active items found",
  disabled = false,
  allowClear = false,
  error = false,
  className,
  isLoose,
  chemicalId,
  uom,
  excludeIds,
}: ItemSelectProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 250);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: pageData, isFetching } = useItemsPage({
    page: 1,
    limit: 50,
    isActive: true,
    search: debouncedSearch || undefined,
    sortBy: "itemCode",
    sortOrder: "asc",
    isLoose,
    chemicalId,
    uom,
  });

  const fetchedItems = useMemo(
    () => pageData?.items ?? [],
    [pageData?.items]
  );

  const missingSelected =
    Boolean(value) && !fetchedItems.some((item) => item.id === value);

  const { data: selectedItemFallback } = useItem(
    missingSelected ? value : undefined
  );

  const allItems = useMemo(() => {
    const list = [...fetchedItems];

    if (
      selectedItemFallback &&
      !list.some((item) => item.id === selectedItemFallback.id)
    ) {
      list.unshift(selectedItemFallback);
    }

    if (excludeIds && excludeIds.length > 0) {
      const excluded = new Set(excludeIds);

      return list.filter((item) => !excluded.has(item.id) || item.id === value);
    }

    return list;
  }, [fetchedItems, selectedItemFallback, excludeIds, value]);

  const options = useMemo(() => allItems.map(toItemOption), [allItems]);

  return (
    <SearchableCombobox
      options={options}
      value={value}
      onChange={(nextId) => {
        const matched = allItems.find((item) => item.id === nextId);

        onChange(nextId, matched);
      }}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      emptyText={emptyText}
      disabled={disabled}
      allowClear={allowClear}
      error={error}
      className={className}
      onSearchChange={setSearchTerm}
      isLoading={isFetching}
      disableClientFilter
    />
  );
}
