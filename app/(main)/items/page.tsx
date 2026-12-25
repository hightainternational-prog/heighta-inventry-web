"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Power,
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
  useBrands,
  useChemicals,
  useItemsPage,
  useStock,
  useToggleItemStatus,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTableState } from "@/hooks/useTableState";
import type { Uom } from "@/types/common";
import { ALL_ITEM_UOMS } from "@/types/dto/item.dto";
import type { Item } from "@/types/inventory";

export default function ItemsPage() {
  usePageTitle("Items");

  const router = useRouter();

  const table = useTableState({
    initialLimit: 20,
    initialSortBy: "itemCode",
    initialSortOrder: "asc",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [chemicalId, setChemicalId] = useState<string>("");
  const [brandId, setBrandId] = useState<string>("");
  const [uom, setUom] = useState<string>("all");
  const [isLoose, setIsLoose] = useState<"all" | "true" | "false">("all");

  const [chemSearch, setChemSearch] = useState("");
  const [debouncedChemSearch, setDebouncedChemSearch] = useState("");
  const [brandSearch, setBrandSearch] = useState("");
  const [debouncedBrandSearch, setDebouncedBrandSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(table.search.trim()), 250);

    return () => clearTimeout(t);
  }, [table.search]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedChemSearch(chemSearch.trim()), 250);

    return () => clearTimeout(t);
  }, [chemSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedBrandSearch(brandSearch.trim()), 250);

    return () => clearTimeout(t);
  }, [brandSearch]);

  const query = useMemo(
    () => ({
      ...table.queryParams,
      search: debouncedSearch || undefined,
      chemicalId: chemicalId || undefined,
      brandId: brandId || undefined,
      uom: uom === "all" ? undefined : (uom as Uom),
      isLoose: isLoose === "all" ? undefined : isLoose === "true",
    }),
    [table.queryParams, debouncedSearch, chemicalId, brandId, uom, isLoose]
  );

  const { data: pageData, isLoading, isError } = useItemsPage(query);

  const { data: chemicals = [], isFetching: isFetchingChemicals } =
    useChemicals(debouncedChemSearch);

  const { data: brands = [], isFetching: isFetchingBrands } =
    useBrands(debouncedBrandSearch);

  const { data: stock = [] } = useStock();

  const toggleStatus = useToggleItemStatus();

  const [toggleTarget, setToggleTarget] = useState<Item | null>(null);

  const chemMap = useMemo(
    () => new Map(chemicals.map((c) => [c.id, c.name])),
    [chemicals]
  );

  const brandMap = useMemo(
    () => new Map(brands.map((b) => [b.id, b.name])),
    [brands]
  );

  const items = pageData?.items ?? [];
  const total = pageData?.total ?? 0;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const hasActiveFilters =
    Boolean(table.search) ||
    table.isActive !== "all" ||
    Boolean(chemicalId) ||
    Boolean(brandId) ||
    uom !== "all" ||
    isLoose !== "all";

  const resetFilters = () => {
    table.setSearch("");
    table.setIsActive("all");
    setChemicalId("");
    setBrandId("");
    setUom("all");
    setIsLoose("all");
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

  const getItemTotalQty = (itemId: string) =>
    stock
      .filter((s) => s.itemId === itemId)
      .reduce((sum, s) => sum + s.qty, 0);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Items"
        description="Chemical products, packed drums, loose bulk items, and conversion equivalents."
        actions={
          <Button
            asChild
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/items/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Item
            </Link>
          </Button>
        }
      />

      {/* Search & Filters Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              placeholder="Search code or name..."
              className="h-9 pl-9 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
            />
          </div>

          <Select
            value={table.isActive}
            onValueChange={(val) =>
              table.setIsActive(val as "all" | "true" | "false")
            }
          >
            <SelectTrigger className="h-9 w-[135px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="true">Active</SelectItem>
              <SelectItem value="false">Inactive</SelectItem>
            </SelectContent>
          </Select>

          <div className="w-[190px]">
            <SearchableCombobox
              options={chemicals.map((c) => ({
                value: c.id,
                label: c.name,
                sublabel: c.casNo ? `CAS: ${c.casNo}` : undefined,
              }))}
              value={chemicalId}
              onChange={(val) => {
                setChemicalId(val);
                table.setPage(1);
              }}
              placeholder="All Chemicals"
              searchPlaceholder="Search chemical..."
              allowClear
              onSearchChange={setChemSearch}
              isLoading={isFetchingChemicals}
              className="h-9"
            />
          </div>

          <div className="w-[180px]">
            <SearchableCombobox
              options={brands.map((b) => ({
                value: b.id,
                label: b.name,
                sublabel: b.description,
              }))}
              value={brandId}
              onChange={(val) => {
                setBrandId(val);
                table.setPage(1);
              }}
              placeholder="All Brands"
              searchPlaceholder="Search brand..."
              allowClear
              onSearchChange={setBrandSearch}
              isLoading={isFetchingBrands}
              className="h-9"
            />
          </div>

          <Select
            value={uom}
            onValueChange={(val) => {
              setUom(val);
              table.setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-[125px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
              <SelectValue placeholder="All UOM" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All UOM</SelectItem>
              {ALL_ITEM_UOMS.map((u) => (
                <SelectItem key={u} value={u}>
                  {u}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={isLoose}
            onValueChange={(val) => {
              setIsLoose(val as "all" | "true" | "false");
              table.setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-[130px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="false">Packed</SelectItem>
              <SelectItem value="true">Loose</SelectItem>
            </SelectContent>
          </Select>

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
      </div>

      {/* Table Surface */}
      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading items...</p>
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
          <p className="text-sm font-medium text-[#C62828]">
            Unable to load items.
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
                      onClick={() => table.toggleSort("itemCode")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Code
                      {renderSortIcon("itemCode")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("itemName")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Name
                      {renderSortIcon("itemName")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Chemical
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Brand
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("uom")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      UOM
                      {renderSortIcon("uom")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    Pack Size
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Type
                  </th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    Total Qty
                  </th>
                  <th className="px-3.5 py-2.5 text-left whitespace-nowrap">
                    Status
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
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-6 py-12 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                        <p className="text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                          No items found
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Try adjusting your search or filter, or add a new item.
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
                            <Link href="/items/new">
                              <Plus className="mr-1.5 h-4 w-4" />
                              New Item
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const chemicalName =
                      item.chemicalName ||
                      (item.chemicalId ? chemMap.get(item.chemicalId) : undefined) ||
                      "—";

                    const brandName =
                      item.brandName ||
                      (item.brandId ? brandMap.get(item.brandId) : undefined) ||
                      "—";

                    const totalQty = getItemTotalQty(item.id);

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800/60"
                      >
                        <td className="px-3.5 py-2.5 align-middle">
                          <span className="font-mono text-xs font-semibold text-[#0D3C75] dark:text-blue-300">
                            {item.code}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 align-middle">
                          <Link
                            href={`/items/${item.id}`}
                            className="font-medium text-[#1565C0] hover:underline"
                          >
                            {item.name}
                          </Link>
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {chemicalName}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {brandName}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-[#1A2233] dark:text-slate-200">
                          {item.uom}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right tabular-nums text-[#1A2233] dark:text-slate-200">
                          {item.packSize !== null && item.packUnit
                            ? `${item.packSize} ${item.packUnit}`
                            : "—"}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle">
                          {item.isLoose ? (
                            <span className="inline-flex rounded bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 text-xs font-medium text-[#B26A00] dark:text-amber-300">
                              Loose
                            </span>
                          ) : item.looseEquivalent ? (
                            <span className="inline-flex rounded bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-xs font-medium text-[#1565C0] dark:text-blue-300">
                              Packed ({item.looseEquivalent} L/kg)
                            </span>
                          ) : (
                            <span className="inline-flex rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                              Packed
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right font-semibold tabular-nums text-[#1A2233] dark:text-slate-200">
                          {totalQty.toLocaleString()} {item.uom}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-xs text-slate-500 whitespace-nowrap">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-3.5 py-2.5 align-middle text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => router.push(`/items/${item.id}`)}
                              title="View"
                              className="h-8 w-8"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                router.push(`/items/${item.id}/edit`)
                              }
                              title="Edit"
                              className="h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setToggleTarget(item)}
                              title={
                                item.status === "active"
                                  ? "Deactivate"
                                  : "Activate"
                              }
                              className={
                                item.status === "active"
                                  ? "h-8 w-8 text-[#C62828] hover:bg-red-50"
                                  : "h-8 w-8 text-[#2E7D32] hover:bg-emerald-50"
                              }
                            >
                              <Power className="h-4 w-4" />
                            </Button>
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
        open={Boolean(toggleTarget)}
        onOpenChange={(open) => !open && setToggleTarget(null)}
        title={
          toggleTarget?.status === "active"
            ? `Deactivate "${toggleTarget.name}"?`
            : `Activate "${toggleTarget?.name}"?`
        }
        description={
          toggleTarget?.status === "active"
            ? "Inactive items cannot be selected in new transactions."
            : "This item will be available for transactions again."
        }
        confirmLabel={
          toggleTarget?.status === "active" ? "Deactivate" : "Activate"
        }
        variant={toggleTarget?.status === "active" ? "danger" : "primary"}
        isLoading={toggleStatus.isPending}
        onConfirm={async () => {
          if (!toggleTarget) return;
          await toggleStatus.mutateAsync({
            id: toggleTarget.id,
            status: toggleTarget.status === "active" ? "inactive" : "active",
          });
          setToggleTarget(null);
        }}
      />
    </div>
  );
}
