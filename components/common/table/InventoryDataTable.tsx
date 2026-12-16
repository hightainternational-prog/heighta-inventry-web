"use client";

import React, { useMemo, useState } from "react";

import type {
  ColumnDef,
  SortingState,
} from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface StatusFilterOption {
  label: string;
  value: string;
}

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  searchPlaceholder?: string;
  searchKeys?: (keyof TData | ((row: TData) => string))[];
  statusFilterKey?: keyof TData;
  statusOptions?: StatusFilterOption[];
  extraFilters?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  pageSize?: number;
  isLoading?: boolean;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData>({
  data,
  columns,
  searchPlaceholder = "Search...",
  searchKeys,
  statusFilterKey,
  statusOptions,
  extraFilters,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter, or add a new record.",
  emptyAction,
  pageSize = 15,
  isLoading = false,
  onRowClick,
}: DataTableProps<TData>) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([]);

  const filteredData = useMemo(() => {
    let result = data;

    if (statusFilterKey && statusFilter !== "all") {
      result = result.filter(
        (row) =>
          String(row[statusFilterKey] ?? "").toLowerCase() ===
          statusFilter.toLowerCase()
      );
    }

    const q = search.trim().toLowerCase();

    if (q) {
      result = result.filter((row) => {
        if (searchKeys && searchKeys.length > 0) {
          return searchKeys.some((key) => {
            const val = typeof key === "function" ? key(row) : row[key];

            return String(val ?? "")
              .toLowerCase()
              .includes(q);
          });
        }

        return JSON.stringify(row).toLowerCase().includes(q);
      });
    }

    return result;
  }, [data, search, searchKeys, statusFilterKey, statusFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize },
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading records...</p>
      </div>
    );
  }

  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = Math.max(1, table.getPageCount());

  return (
    <div className="space-y-3">
      {/* Search & Filters Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                table.setPageIndex(0);
              }}
              placeholder={searchPlaceholder}
              className="h-9 pl-9 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
            />
          </div>

          {statusFilterKey && statusOptions && statusOptions.length > 0 && (
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                table.setPageIndex(0);
              }}
            >
              <SelectTrigger className="h-9 w-[150px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {statusOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {extraFilters}
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {filteredData.length} {filteredData.length === 1 ? "record" : "records"}
        </div>
      </div>

      {/* Table Surface */}
      <div className="overflow-hidden rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="max-h-[600px] overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-[#EBF3FC] dark:bg-slate-800 border-b border-[#E3E8F0] dark:border-slate-700">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();

                    const meta = header.column.columnDef.meta as
                      | { align?: "left" | "right" | "center"; className?: string }
                      | undefined;

                    return (
                      <th
                        key={header.id}
                        className={cn(
                          "px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wide text-[#0D3C75] dark:text-slate-200 whitespace-nowrap",
                          meta?.align === "right"
                            ? "text-right"
                            : meta?.align === "center"
                              ? "text-center"
                              : "text-left",
                          meta?.className
                        )}
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className={cn(
                              "inline-flex items-center gap-1 hover:text-[var(--brand-primary)]",
                              meta?.align === "right" && "flex-row-reverse"
                            )}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            {sorted === "asc" ? (
                              <ArrowUp className="h-3.5 w-3.5" />
                            ) : sorted === "desc" ? (
                              <ArrowDown className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowUpDown className="h-3 w-3 opacity-45" />
                            )}
                          </button>
                        ) : (
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <p className="text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                        {emptyTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {emptyDescription}
                      </p>
                      {emptyAction && <div className="mt-2">{emptyAction}</div>}
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(
                      "transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800/60",
                      onRowClick && "cursor-pointer"
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const meta = cell.column.columnDef.meta as
                        | { align?: "left" | "right" | "center"; className?: string }
                        | undefined;

                      return (
                        <td
                          key={cell.id}
                          className={cn(
                            "px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200",
                            meta?.align === "right" && "text-right tabular-nums",
                            meta?.align === "center" && "text-center",
                            meta?.className
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#E3E8F0] dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">
            Page {pageIndex + 1} of {pageCount}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
