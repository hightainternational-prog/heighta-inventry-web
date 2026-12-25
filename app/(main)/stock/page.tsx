"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  History,
  RotateCcw,
  Search,
} from "lucide-react";

import { PrintButton, PrintableDocument } from "@/components/common/Letterhead";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { ItemSelect } from "@/components/items/ItemSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocations, useStockPage } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTableState } from "@/hooks/useTableState";

export default function StockPage() {
  usePageTitle("Stock");

  const table = useTableState({
    initialLimit: 20,
    initialSortBy: "itemCode",
    initialSortOrder: "asc",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [itemId, setItemId] = useState("");
  const [locationId, setLocationId] = useState("");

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
      itemId: itemId || undefined,
      locationId: locationId || undefined,
    }),
    [
      table.page,
      table.limit,
      table.sortBy,
      table.sortOrder,
      debouncedSearch,
      itemId,
      locationId,
    ]
  );

  const { data: pageData, isLoading, isError } = useStockPage(query);

  const { data: locations = [] } = useLocations();

  const rows = pageData?.items ?? [];
  const total = pageData?.total ?? 0;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const hasActiveFilters =
    Boolean(table.search) || Boolean(itemId) || Boolean(locationId);

  const resetFilters = () => {
    table.setSearch("");
    setItemId("");
    setLocationId("");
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

  const selectedLocationLabel = !locationId
    ? "All Warehouses"
    : locations.find((l) => l.id === locationId)?.name || "Warehouse";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Stock Balances"
        description="Read-only current stock quantities per item and warehouse."
        actions={
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/stock-movements">
                <History className="mr-1.5 h-4 w-4" />
                Movements Ledger
              </Link>
            </Button>
            <PrintButton label="Print Stock Report" />
          </div>
        }
      />

      {/* Filters (hidden in print) */}
      <div className="no-print flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={table.search}
            onChange={(e) => table.setSearch(e.target.value)}
            placeholder="Search item code or name..."
            className="h-9 pl-9 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
          />
        </div>

        <div className="w-[210px]">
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

        <div className="w-[190px]">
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

      {/* Screen Table */}
      <div className="no-print">
        {isLoading ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
            <p className="mt-3 text-sm text-slate-500">Loading stock balances...</p>
          </div>
        ) : isError ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
            <p className="text-sm font-medium text-[#C62828]">
              Unable to load stock balances.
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
                        onClick={() => table.toggleSort("itemCode")}
                        className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                      >
                        Item Code
                        {renderSortIcon("itemCode")}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => table.toggleSort("itemName")}
                        className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                      >
                        Item Name
                        {renderSortIcon("itemName")}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                      UOM
                    </th>
                    <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => table.toggleSort("locationCode")}
                        className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                      >
                        Warehouse
                        {renderSortIcon("locationCode")}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => table.toggleSort("qty")}
                        className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                      >
                        Qty
                        {renderSortIcon("qty")}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => table.toggleSort("updatedAt")}
                        className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                      >
                        Updated
                        {renderSortIcon("updatedAt")}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-sm text-slate-500"
                      >
                        No matching stock records.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr
                        key={`${row.itemId}::${row.locationId}`}
                        className="hover:bg-[#F6F8FB] dark:hover:bg-slate-800/50"
                      >
                        <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0D3C75] dark:text-blue-300">
                          {row.itemCode || "—"}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <Link
                            href={`/items/${row.itemId}`}
                            className="font-medium text-[#1565C0] hover:underline"
                          >
                            {row.itemName || "—"}
                          </Link>
                        </td>
                        <td className="px-3.5 py-2.5">{row.uom || "—"}</td>
                        <td className="px-3.5 py-2.5 text-[#1A2233] dark:text-slate-200">
                          {row.locationCode
                            ? row.locationName
                              ? `${row.locationCode} — ${row.locationName}`
                              : row.locationCode
                            : row.locationName || "—"}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold tabular-nums text-[#1565C0] dark:text-blue-400">
                          {row.qtyStr ?? row.qty} {row.uom || ""}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                          {row.updatedAt
                            ? new Date(row.updatedAt).toLocaleString()
                            : "—"}
                        </td>
                      </tr>
                    ))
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

      {/* Printable Letterhead Report */}
      <div className="hidden print:block">
        <PrintableDocument
          title="Stock Report"
          documentNo={`STK-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`}
          date={new Date().toISOString().slice(0, 10)}
          meta={[
            { label: "Warehouse Scope", value: selectedLocationLabel },
            { label: "Total Records Listed", value: String(rows.length) },
          ]}
          signatures={["Storekeeper", "Checked by"]}
        >
          <table className="print-table w-full border-collapse text-xs">
            <thead>
              <tr className="border-y border-black bg-slate-100">
                <th className="px-2 py-2 text-left">Item Code</th>
                <th className="px-2 py-2 text-left">Item Name</th>
                <th className="px-2 py-2 text-left">UOM</th>
                <th className="px-2 py-2 text-left">Warehouse</th>
                <th className="px-2 py-2 text-right">Qty</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={`${row.itemId}::${row.locationId}`}
                  className="border-b border-slate-200"
                >
                  <td className="px-2 py-1.5 font-mono">{row.itemCode || "—"}</td>
                  <td className="px-2 py-1.5">{row.itemName || "—"}</td>
                  <td className="px-2 py-1.5">{row.uom || "—"}</td>
                  <td className="px-2 py-1.5">
                    {row.locationCode || row.locationName || "—"}
                  </td>
                  <td className="px-2 py-1.5 text-right font-semibold tabular-nums">
                    {row.qtyStr ?? row.qty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </PrintableDocument>
      </div>
    </div>
  );
}
