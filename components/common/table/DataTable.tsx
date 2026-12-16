"use client";

import React from "react";

import { cn } from "@/lib/utils";
import type { CustomPaginationProps } from "@/components/common/CustomPagination";
import CustomPagination from "@/components/common/CustomPagination";


export interface Column<T> {
  id?: string;
  header: React.ReactNode | ((props: { table: any }) => React.ReactNode);
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  isError?: boolean;
  pagination?: CustomPaginationProps;
  rowClassName?: (item: T) => string;
  showCheckboxes?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  isError = false,
  pagination,
  rowClassName,
  showCheckboxes = true,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-4 text-[14px] text-[#64748B] dark:text-slate-400">Loading...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-950">
        <p className="text-[14px] text-red-500">Error loading data. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-lg border border-[#E4E4E7] dark:border-slate-700 bg-white dark:bg-slate-950 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]">
      {/* Table Scoll Container */}
      <div className="h-[550px] overflow-auto relative w-full">
        <table className="w-full caption-bottom text-xs">
          <thead className="[&_tr]:border-b">
            <tr className="h-[36px] border-b border-[#E7E7EB] dark:border-slate-700 bg-[var(--brand-primary-light)] hover:bg-[var(--brand-primary-light)]">
              {columns.map((col, index) => (
                <th
                  key={col.id || index}
                  className={cn(
                    "h-9 px-2 text-left align-middle font-semibold text-[#1D293D] dark:text-slate-100 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                    col.headerClassName || col.className
                  )}
                >
                  {typeof col.header === "function" ? col.header({ table: {} }) : col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {data.map((item) => (
              <tr
                key={keyExtractor(item)}
                className={cn(
                  "h-[50px] border-b border-[#E7E5E4] dark:border-slate-700 transition-colors hover:bg-[#FFF9FC] dark:hover:bg-slate-900 data-[state=selected]:bg-muted",
                  rowClassName?.(item)
                )}
              >
                {columns.map((col, index) => (
                  <td
                    key={col.id || index}
                    className={cn(
                      "p-1.5 align-middle",
                      showCheckboxes && "[&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                      col.className
                    )}
                  >
                    {col.cell
                      ? col.cell(item)
                      : col.accessorKey
                        ? (item[col.accessorKey] as React.ReactNode)
                        : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && <CustomPagination {...pagination} />}
    </div>
  );
}
