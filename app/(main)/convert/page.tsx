"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCancelConversion,
  useConversionsPage,
  useLocations,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTableState } from "@/hooks/useTableState";
import type {
  ConversionDirection as ApiConversionDirection,
  DocStatus,
} from "@/types/common";
import type { Conversion } from "@/types/inventory";

export default function ConvertPage() {
  usePageTitle("Convert");

  const router = useRouter();

  const table = useTableState({
    initialLimit: 20,
    initialSortBy: "createdAt",
    initialSortOrder: "desc",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [locationId, setLocationId] = useState("");

  const [directionFilter, setDirectionFilter] = useState<
    "all" | ApiConversionDirection
  >("all");

  const [statusFilter, setStatusFilter] = useState<"all" | DocStatus>("all");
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
      locationId: locationId || undefined,
      direction: directionFilter === "all" ? undefined : directionFilter,
      status: statusFilter === "all" ? undefined : statusFilter,
    }),
    [
      table.page,
      table.limit,
      table.sortBy,
      table.sortOrder,
      debouncedSearch,
      fromDate,
      toDate,
      locationId,
      directionFilter,
      statusFilter,
    ]
  );

  const { data: pageData, isLoading, isError } = useConversionsPage(query);

  const { data: locations = [] } = useLocations();

  const cancelConversion = useCancelConversion();

  const [cancelTarget, setCancelTarget] = useState<Conversion | null>(null);

  const locMap = useMemo(
    () => new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`])),
    [locations]
  );

  const conversions = pageData?.items ?? [];
  const total = pageData?.total ?? 0;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const hasActiveFilters =
    Boolean(table.search) ||
    statusFilter !== "all" ||
    directionFilter !== "all" ||
    Boolean(locationId) ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const resetFilters = () => {
    table.setSearch("");
    setStatusFilter("all");
    setDirectionFilter("all");
    setLocationId("");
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
        title="Stock Conversions"
        description="Convert packed drums to loose stock or repackage loose stock into drums."
        actions={
          <Button
            asChild
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/convert/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Conversion
            </Link>
          </Button>
        }
      />

      {/* Search & Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={table.search}
            onChange={(e) => table.setSearch(e.target.value)}
            placeholder="Search conversion no or items..."
            className="h-9 pl-9 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as "all" | DocStatus);
            table.setPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-[130px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={directionFilter}
          onValueChange={(val) => {
            setDirectionFilter(val as "all" | ApiConversionDirection);
            table.setPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-[155px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
            <SelectValue placeholder="All Directions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Directions</SelectItem>
            <SelectItem value="PACK_TO_LOOSE">Pack → Loose</SelectItem>
            <SelectItem value="LOOSE_TO_PACK">Loose → Pack</SelectItem>
          </SelectContent>
        </Select>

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

      {/* Table Surface */}
      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading conversions...</p>
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
          <p className="text-sm font-medium text-[#C62828]">
            Unable to load conversions.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="max-h-[600px] overflow-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-[#EBF3FC] dark:bg-slate-800 border-b border-[#E3E8F0] dark:border-slate-700 text-xs font-semibold uppercase tracking-wide text-[#0D3C75] dark:text-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("conversionNo")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Conversion No
                      {renderSortIcon("conversionNo")}
                    </button>
                  </th>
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
                    Warehouse
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Direction
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    From
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    To
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    Factor
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("status")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Status
                      {renderSortIcon("status")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("createdAt")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Created
                      {renderSortIcon("createdAt")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                {conversions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                        <p className="text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                          No conversions recorded
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Try adjusting your search or filter, or add a new conversion.
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          {hasActiveFilters && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={resetFilters}
                            >
                              Clear filters
                            </Button>
                          )}
                          <Button asChild size="sm">
                            <Link href="/convert/new">
                              <Plus className="mr-1.5 h-4 w-4" />
                              New Conversion
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  conversions.map((cnv) => {
                    const locationLabel = cnv.locationCode
                      ? cnv.locationName
                        ? `${cnv.locationCode} — ${cnv.locationName}`
                        : cnv.locationCode
                      : locMap.get(cnv.locationId) || cnv.locationName || "—";

                    const fromDisplay = `${cnv.fromQtyStr ?? cnv.fromQty}${cnv.fromUom ? ` ${cnv.fromUom}` : ""}${cnv.fromItemName ? ` ${cnv.fromItemName}` : ""}`;
                    const toDisplay = `${cnv.toQtyStr ?? cnv.toQty}${cnv.toUom ? ` ${cnv.toUom}` : ""}${cnv.toItemName ? ` ${cnv.toItemName}` : ""}`;

                    return (
                      <tr
                        key={cnv.id}
                        className="transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800/60"
                      >
                        <td className="px-3.5 py-2.5 align-middle">
                          <Link
                            href={`/convert/${cnv.id}`}
                            className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
                          >
                            {cnv.conversionNo}
                          </Link>
                        </td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-[#1A2233] dark:text-slate-200">
                          {cnv.date}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {locationLabel}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-[#1A2233] dark:text-slate-200">
                          {cnv.direction === "pack_to_loose"
                            ? "Pack → Loose"
                            : "Loose → Pack"}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {fromDisplay}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {toDisplay}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right tabular-nums text-[#1A2233] dark:text-slate-200">
                          {cnv.factorUsed ?? "—"}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle">
                          <StatusBadge status={cnv.status} />
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-xs text-slate-500 whitespace-nowrap">
                          {cnv.createdAt
                            ? new Date(cnv.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => router.push(`/convert/${cnv.id}`)}
                              title="View / Print"
                              className="h-8 w-8"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {cnv.status === "active" && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setCancelTarget(cnv)}
                                title="Cancel Conversion"
                                className="h-8 w-8 text-[#C62828] hover:bg-red-50"
                              >
                                <Ban className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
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

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title={`Cancel Conversion "${cancelTarget?.conversionNo}"?`}
        description="This will revert converted target stock back to the source item."
        confirmLabel="Cancel Conversion"
        variant="danger"
        isLoading={cancelConversion.isPending}
        onConfirm={async () => {
          if (!cancelTarget) return;

          try {
            await cancelConversion.mutateAsync(cancelTarget.id);
          } finally {
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
}
