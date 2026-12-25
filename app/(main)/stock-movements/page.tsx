"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { ItemSelect } from "@/components/items/ItemSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocations, useMovementsPage } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTableState } from "@/hooks/useTableState";
import type { MovementType } from "@/types/common";

const MOVEMENT_TYPES: MovementType[] = [
  "PURCHASE",
  "SALE",
  "TRANSFER_IN",
  "TRANSFER_OUT",
  "CONVERT_IN",
  "CONVERT_OUT",
  "PRODUCTION_IN",
  "PRODUCTION_OUT",
  "REVERSAL",
];

export default function StockMovementsPage() {
  usePageTitle("Stock Movements");

  const table = useTableState({
    initialLimit: 20,
    initialSortBy: "createdAt",
    initialSortOrder: "desc",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [itemId, setItemId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | MovementType>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(table.search.trim()), 250);

    return () => clearTimeout(t);
  }, [table.search]);

  const query = useMemo(
    () => ({
      page: table.page,
      limit: table.limit,
      search: debouncedSearch || undefined,
      sortBy: table.sortBy,
      sortOrder: table.sortOrder,
      from: fromDate || undefined,
      to: toDate || undefined,
      itemId: itemId || undefined,
      locationId: locationId || undefined,
      type: typeFilter === "all" ? undefined : typeFilter,
    }),
    [
      table.page,
      table.limit,
      table.sortBy,
      table.sortOrder,
      debouncedSearch,
      fromDate,
      toDate,
      itemId,
      locationId,
      typeFilter,
    ]
  );

  const { data: pageData, isLoading, isError } = useMovementsPage(query);

  const { data: locations = [] } = useLocations();

  const rows = pageData?.items ?? [];
  const total = pageData?.total ?? 0;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const hasActiveFilters =
    Boolean(table.search) ||
    Boolean(itemId) ||
    Boolean(locationId) ||
    typeFilter !== "all" ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const resetFilters = () => {
    table.setSearch("");
    setItemId("");
    setLocationId("");
    setTypeFilter("all");
    setFromDate("");
    setToDate("");
    table.setPage(1);
  };

  const renderSortIcon = (col: string) => {
    if (table.sortBy !== col) {
      return <ArrowUpDown className="h-3 w-3 opacity-45" />;
    }

    return table.sortOrder === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5" />
    );
  };

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Stock Movements"
        description="Read-only append-only ledger of all stock increases, deductions, and reversals."
        backHref="/stock"
      />

      {/* Search & Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={table.search}
            onChange={(e) => table.setSearch(e.target.value)}
            placeholder="Search item code or name..."
            className="h-9 pl-9 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
          />
        </div>

        <div className="w-[200px]">
          <ItemSelect
            value={itemId}
            onChange={(val) => {
              setItemId(val);
              table.setPage(1);
            }}
            placeholder="All Items"
            allowClear
            className="h-9"
          />
        </div>

        <div className="w-[180px]">
          <SearchableCombobox
            options={locations.map((l) => ({
              value: l.id,
              label: `${l.code} — ${l.name}`,
            }))}
            value={locationId}
            onChange={(val) => {
              setLocationId(val);
              table.setPage(1);
            }}
            placeholder="All Warehouses"
            searchPlaceholder="Search warehouse..."
            allowClear
            className="h-9"
          />
        </div>

        <Select
          value={typeFilter}
          onValueChange={(val) => {
            setTypeFilter(val as "all" | MovementType);
            table.setPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-[165px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {MOVEMENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              table.setPage(1);
            }}
            className="h-9 w-36 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
            aria-label="From date"
          />
          <span className="text-xs text-slate-400">to</span>
          <Input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              table.setPage(1);
            }}
            className="h-9 w-36 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
            aria-label="To date"
          />
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-9 px-2.5 text-xs text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="mr-1 h-3.5 w-3.5" />
            Reset
          </Button>
        )}

        <div className="ml-auto text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {total} {total === 1 ? "record" : "records"}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading stock movements...</p>
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
          <p className="text-sm font-medium text-[#C62828]">
            Unable to load stock movements.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="max-h-[620px] overflow-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-[#EBF3FC] dark:bg-slate-800 border-b border-[#E3E8F0] dark:border-slate-700 text-xs font-semibold uppercase tracking-wide text-[#0D3C75] dark:text-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("date")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Date
                      {renderSortIcon("date")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("type")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Type
                      {renderSortIcon("type")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Ref
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Item
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    WH
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("qtyChange")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Qty Change
                      {renderSortIcon("qtyChange")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    Balance After
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("createdAt")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Recorded
                      {renderSortIcon("createdAt")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      No stock movements recorded.
                    </td>
                  </tr>
                ) : (
                  rows.map((mov) => {
                    const isPositive = mov.qtyChange >= 0;

                    const displayChange = mov.qtyChangeStr
                      ? isPositive && !mov.qtyChangeStr.startsWith("+")
                        ? `+${mov.qtyChangeStr}`
                        : mov.qtyChangeStr
                      : isPositive
                        ? `+${mov.qtyChange}`
                        : String(mov.qtyChange);

                    return (
                      <tr
                        key={mov.id}
                        className="hover:bg-[#F6F8FB] dark:hover:bg-slate-800/50"
                      >
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          {mov.date}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium">
                            {mov.type}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                          {mov.refType || mov.referenceNo || "—"}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <Link
                            href={`/items/${mov.itemId}`}
                            className="font-medium text-[#1565C0] hover:underline"
                          >
                            {mov.itemCode ? `${mov.itemCode} — ` : ""}
                            {mov.itemName || "—"}
                          </Link>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-xs">
                          {mov.locationCode || "—"}
                        </td>
                        <td
                          className={`px-3.5 py-2.5 text-right font-semibold tabular-nums ${
                            isPositive ? "text-[#2E7D32]" : "text-[#C62828]"
                          }`}
                        >
                          {displayChange} {mov.uom || ""}
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          {mov.balanceAfterStr ?? mov.balanceAfter} {mov.uom || ""}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                          {mov.createdAt
                            ? new Date(mov.createdAt).toLocaleString()
                            : "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-[#E3E8F0] dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
            <span className="tabular-nums">
              Page {table.page} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                onClick={() => table.setPage(Math.max(1, table.page - 1))}
                disabled={table.page <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                onClick={() =>
                  table.setPage(Math.min(totalPages, table.page + 1))
                }
                disabled={table.page >= totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
