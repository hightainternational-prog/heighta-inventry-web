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
  useCancelSale,
  useCustomers,
  useLocations,
  useSalesPage,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTableState } from "@/hooks/useTableState";
import type { DocStatus } from "@/types/common";
import type { Sale } from "@/types/inventory";

export default function SalesPage() {
  usePageTitle("Sales");

  const router = useRouter();

  const table = useTableState({
    initialLimit: 20,
    initialSortBy: "createdAt",
    initialSortOrder: "desc",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [locationId, setLocationId] = useState("");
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
      customerId: customerId || undefined,
      locationId: locationId || undefined,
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
      customerId,
      locationId,
      statusFilter,
    ]
  );

  const { data: pageData, isLoading, isError } = useSalesPage(query);
  const { data: customers = [] } = useCustomers();
  const { data: locations = [] } = useLocations();
  const cancelSale = useCancelSale();

  const [cancelTarget, setCancelTarget] = useState<Sale | null>(null);

  const cusMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c.name])),
    [customers]
  );

  const locMap = useMemo(
    () => new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`])),
    [locations]
  );

  const sales = pageData?.items ?? [];
  const total = pageData?.total ?? 0;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const hasActiveFilters =
    Boolean(table.search) ||
    statusFilter !== "all" ||
    Boolean(customerId) ||
    Boolean(locationId) ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const resetFilters = () => {
    table.setSearch("");
    setStatusFilter("all");
    setCustomerId("");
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
        title="Sales"
        description="Customer sales dispatches and stock deductions."
        actions={
          <Button
            asChild
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/sales/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Sale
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
            placeholder="Search invoice no or customer..."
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
          <SelectTrigger className="h-9 w-[135px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <div className="w-[190px]">
          <SearchableCombobox
            options={customers.map((c) => ({
              value: c.id,
              label: `${c.code} — ${c.name}`,
            }))}
            value={customerId}
            onChange={(val) => {
              setCustomerId(val);
              table.setPage(1);
            }}
            placeholder="All Customers"
            searchPlaceholder="Search customer..."
            allowClear
            className="h-9"
          />
        </div>

        <div className="w-[185px]">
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
          <p className="mt-3 text-sm text-slate-500">Loading sales...</p>
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
          <p className="text-sm font-medium text-[#C62828]">
            Unable to load sales.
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
                      onClick={() => table.toggleSort("invNo")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Invoice No
                      {renderSortIcon("invNo")}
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
                    Customer
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Warehouse
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    Lines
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
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                        <p className="text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                          No sales recorded
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Try adjusting your search or filter, or add a new sale.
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
                            <Link href="/sales/new">
                              <Plus className="mr-1.5 h-4 w-4" />
                              New Sale
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sales.map((sale) => {
                    const customerLabel = sale.customerName
                      ? sale.customerCode
                        ? `${sale.customerCode} — ${sale.customerName}`
                        : sale.customerName
                      : cusMap.get(sale.customerId) || "—";

                    const locationLabel = sale.locationName
                      ? sale.locationCode
                        ? `${sale.locationCode} — ${sale.locationName}`
                        : sale.locationName
                      : locMap.get(sale.locationId) || "—";

                    const lineCount = sale.lineCount ?? sale.items.length;

                    return (
                      <tr
                        key={sale.id}
                        className="transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800/60"
                      >
                        <td className="px-3.5 py-2.5 align-middle">
                          <Link
                            href={`/sales/${sale.id}`}
                            className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
                          >
                            {sale.invoiceNo}
                          </Link>
                        </td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-[#1A2233] dark:text-slate-200">
                          {sale.date}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {customerLabel}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {locationLabel}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right tabular-nums text-[#1A2233] dark:text-slate-200">
                          {lineCount}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle">
                          <StatusBadge status={sale.status} />
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-xs text-slate-500 whitespace-nowrap">
                          {sale.createdAt
                            ? new Date(sale.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => router.push(`/sales/${sale.id}`)}
                              title="View / Print"
                              className="h-8 w-8"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {sale.status === "active" && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setCancelTarget(sale)}
                                title="Cancel Sale"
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
        title={`Cancel Sale "${cancelTarget?.invoiceNo}"?`}
        description="This will restore the sold quantities back into warehouse stock."
        confirmLabel="Cancel Sale"
        variant="danger"
        isLoading={cancelSale.isPending}
        onConfirm={async () => {
          if (!cancelTarget) return;

          try {
            await cancelSale.mutateAsync(cancelTarget.id);
          } finally {
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
}
