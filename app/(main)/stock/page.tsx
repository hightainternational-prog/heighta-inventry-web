"use client";

import React, { useMemo, useState } from "react";

import Link from "next/link";

import { Search } from "lucide-react";

import { PrintButton, PrintableDocument } from "@/components/common/Letterhead";
import { PageHeader } from "@/components/common/PageHeader";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useChemicals,
  useItems,
  useLocations,
  useStock,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function StockPage() {
  usePageTitle("Stock");

  const { data: items = [] } = useItems();
  const { data: locations = [] } = useLocations();
  const { data: chemicals = [] } = useChemicals();
  const { data: stock = [] } = useStock();

  const [search, setSearch] = useState("");
  const [chemicalFilter, setChemicalFilter] = useState("all");
  const [formFilter, setFormFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");

  const activeLocations = useMemo(
    () =>
      locationFilter === "all"
        ? locations
        : locations.filter((l) => l.id === locationFilter),
    [locations, locationFilter]
  );

  const chemMap = useMemo(
    () => new Map(chemicals.map((c) => [c.id, c.name])),
    [chemicals]
  );

  const stockLookup = useMemo(() => {
    const map = new Map<string, number>();

    stock.forEach((b) => {
      map.set(`${b.itemId}::${b.locationId}`, b.qty);
    });

    return map;
  }, [stock]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    return items.filter((item) => {
      if (chemicalFilter !== "all" && item.chemicalId !== chemicalFilter) {
        return false;
      }

      if (formFilter === "loose" && !item.isLoose) return false;
      if (formFilter === "packed" && item.isLoose) return false;

      if (q) {
        const chemName = (chemMap.get(item.chemicalId) || "").toLowerCase();

        if (
          !item.code.toLowerCase().includes(q) &&
          !item.name.toLowerCase().includes(q) &&
          !chemName.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [items, chemicalFilter, formFilter, search, chemMap]);

  const columnTotals = useMemo(() => {
    const totals: Record<string, number> = {};

    activeLocations.forEach((loc) => {
      totals[loc.id] = filteredItems.reduce(
        (sum, item) => sum + (stockLookup.get(`${item.id}::${loc.id}`) ?? 0),
        0
      );
    });

    const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);

    return { byLocation: totals, grandTotal };
  }, [activeLocations, filteredItems, stockLookup]);

  const selectedLocationLabel =
    locationFilter === "all"
      ? "All Warehouses"
      : locations.find((l) => l.id === locationFilter)?.name || "Warehouse";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Stock Matrix"
        description="Item × warehouse stock balances across all locations."
        actions={<PrintButton label="Print Stock Report" />}
      />

      {/* Filters (hidden in print) */}
      <div className="no-print flex flex-wrap items-center gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item code or name..."
            className="h-9 pl-9"
          />
        </div>

        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="h-9 w-[190px]">
            <SelectValue placeholder="All Warehouses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Warehouses</SelectItem>
            {locations.map((loc) => (
              <SelectItem key={loc.id} value={loc.id}>
                {loc.code} — {loc.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={chemicalFilter} onValueChange={setChemicalFilter}>
          <SelectTrigger className="h-9 w-[170px]">
            <SelectValue placeholder="All Chemicals" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Chemicals</SelectItem>
            {chemicals.map((ch) => (
              <SelectItem key={ch.id} value={ch.id}>
                {ch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={formFilter} onValueChange={setFormFilter}>
          <SelectTrigger className="h-9 w-[140px]">
            <SelectValue placeholder="All Forms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Forms</SelectItem>
            <SelectItem value="packed">Packed Only</SelectItem>
            <SelectItem value="loose">Loose Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Screen Table */}
      <div className="no-print overflow-hidden rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="max-h-[620px] overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-[#EBF3FC] dark:bg-slate-800 border-b border-[#E3E8F0] dark:border-slate-700 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
              <tr>
                <th className="px-3.5 py-2.5 text-left">Code</th>
                <th className="px-3.5 py-2.5 text-left">Item</th>
                <th className="px-3.5 py-2.5 text-left">Chemical</th>
                <th className="px-3.5 py-2.5 text-left">UOM</th>
                {activeLocations.map((loc) => (
                  <th key={loc.id} className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    {loc.code}
                  </th>
                ))}
                <th className="px-3.5 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={5 + activeLocations.length}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No matching stock records.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const rowTotal = activeLocations.reduce(
                    (sum, loc) =>
                      sum + (stockLookup.get(`${item.id}::${loc.id}`) ?? 0),
                    0
                  );

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F6F8FB] dark:hover:bg-slate-800/50"
                    >
                      <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0D3C75] dark:text-blue-300">
                        {item.code}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <Link
                          href={`/items/${item.id}`}
                          className="font-medium text-[#1565C0] hover:underline"
                        >
                          {item.name}
                        </Link>
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                        {chemMap.get(item.chemicalId) || "—"}
                      </td>
                      <td className="px-3.5 py-2.5">{item.uom}</td>
                      {activeLocations.map((loc) => {
                        const qty = stockLookup.get(`${item.id}::${loc.id}`) ?? 0;

                        return (
                          <td
                            key={loc.id}
                            className={`px-3.5 py-2.5 text-right tabular-nums ${
                              qty === 0
                                ? "text-slate-400"
                                : "font-medium text-[#1A2233] dark:text-slate-100"
                            }`}
                          >
                            {qty.toLocaleString()}
                          </td>
                        );
                      })}
                      <td className="px-3.5 py-2.5 text-right font-bold tabular-nums text-[#1565C0] dark:text-blue-400">
                        {rowTotal.toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {filteredItems.length > 0 && (
              <tfoot className="bg-[#F6F8FB] dark:bg-slate-800/80 border-t-2 border-[#E3E8F0] dark:border-slate-700 font-semibold text-sm">
                <tr>
                  <td colSpan={4} className="px-3.5 py-2.5 text-right text-[#0D3C75] dark:text-slate-200">
                    Column Totals
                  </td>
                  {activeLocations.map((loc) => (
                    <td key={loc.id} className="px-3.5 py-2.5 text-right tabular-nums">
                      {(columnTotals.byLocation[loc.id] ?? 0).toLocaleString()}
                    </td>
                  ))}
                  <td className="px-3.5 py-2.5 text-right tabular-nums text-[#0D3C75] dark:text-blue-300">
                    {columnTotals.grandTotal.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Printable Letterhead Report (visible when printing) */}
      <div className="hidden print:block">
        <PrintableDocument
          title="Stock Report"
          documentNo={`STK-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`}
          date={new Date().toISOString().slice(0, 10)}
          meta={[
            { label: "Warehouse Scope", value: selectedLocationLabel },
            { label: "Total Items Listed", value: String(filteredItems.length) },
          ]}
          signatures={["Storekeeper", "Checked by"]}
        >
          <table className="print-table w-full border-collapse text-xs">
            <thead>
              <tr className="border-y border-black bg-slate-100">
                <th className="px-2 py-2 text-left">Code</th>
                <th className="px-2 py-2 text-left">Item</th>
                <th className="px-2 py-2 text-left">UOM</th>
                {activeLocations.map((loc) => (
                  <th key={loc.id} className="px-2 py-2 text-right">
                    {loc.code}
                  </th>
                ))}
                <th className="px-2 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const rowTotal = activeLocations.reduce(
                  (sum, loc) =>
                    sum + (stockLookup.get(`${item.id}::${loc.id}`) ?? 0),
                  0
                );

                return (
                  <tr key={item.id} className="border-b border-slate-200">
                    <td className="px-2 py-1.5 font-mono">{item.code}</td>
                    <td className="px-2 py-1.5">{item.name}</td>
                    <td className="px-2 py-1.5">{item.uom}</td>
                    {activeLocations.map((loc) => (
                      <td key={loc.id} className="px-2 py-1.5 text-right tabular-nums">
                        {(stockLookup.get(`${item.id}::${loc.id}`) ?? 0).toLocaleString()}
                      </td>
                    ))}
                    <td className="px-2 py-1.5 text-right font-semibold tabular-nums">
                      {rowTotal.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </PrintableDocument>
      </div>
    </div>
  );
}
