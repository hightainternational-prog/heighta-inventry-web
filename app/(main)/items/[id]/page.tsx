"use client";

import React, { useMemo } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { Pencil } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useBrands,
  useChemicals,
  useItem,
  useLocations,
  useMovements,
  useStock,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewItemPage() {
  const params = useParams<{ id: string }>();
  const { data: item, isLoading, isError } = useItem(params.id);
  const { data: chemicals = [] } = useChemicals();
  const { data: brands = [] } = useBrands();
  const { data: locations = [] } = useLocations();
  const { data: stock = [] } = useStock();
  const { data: movements = [] } = useMovements();

  usePageTitle(item ? item.name : "Item Details");

  const chemicalName =
    item?.chemicalName ||
    chemicals.find((c) => c.id === item?.chemicalId)?.name ||
    "—";

  const brandName =
    item?.brandName ||
    (item?.brandId
      ? brands.find((b) => b.id === item.brandId)?.name || "—"
      : "—");

  const warehouseStock = useMemo(() => {
    if (!item) return [];

    return locations.map((loc) => ({
      location: loc,
      qty:
        stock.find((s) => s.itemId === item.id && s.locationId === loc.id)?.qty ??
        0,
    }));
  }, [item, locations, stock]);

  const itemMovements = useMemo(() => {
    if (!item) return [];

    const locMap = new Map(locations.map((l) => [l.id, l]));

    return movements
      .filter((m) => m.itemId === item.id)
      .map((m) => ({
        ...m,
        locationName: locMap.get(m.locationId)?.code || m.locationId,
      }));
  }, [item, locations, movements]);

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading item details...</p>
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">
          {isError ? "Unable to load item." : "Item not found."}
        </p>
        <Button asChild variant="outline">
          <Link href="/items">Back to Items</Link>
        </Button>
      </div>
    );
  }

  const totalQty = warehouseStock.reduce((sum, w) => sum + w.qty, 0);

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-5xl mx-auto">
      <PageHeader
        title={item.name}
        description={`Code: ${item.code} • ${chemicalName} • ${brandName}`}
        backHref="/items"
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={item.status} />
            <Button asChild variant="outline">
              <Link href={`/items/${item.id}/edit`}>
                <Pencil className="mr-1.5 h-4 w-4" />
                Edit Item
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card className="border-[#E3E8F0] dark:border-slate-800 md:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
              Specifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Item Code</span>
              <span className="font-mono font-semibold">{item.code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Chemical</span>
              <span className="font-medium">{chemicalName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Brand</span>
              <span className="font-medium">{brandName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">UOM</span>
              <span className="font-medium">{item.uom}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pack Size</span>
              <span className="font-medium">
                {item.packSize !== null && item.packUnit
                  ? `${item.packSize} ${item.packUnit}`
                  : "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Form</span>
              <span className="font-medium">
                {item.isLoose
                  ? "Loose (up to 3 decimals)"
                  : item.looseEquivalent
                    ? `Packed (1 ${item.uom} = ${item.looseEquivalent} L/kg)`
                    : "Packed (not convertible to loose)"}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E3E8F0] pt-2.5">
              <span className="font-semibold">Total Stock</span>
              <span className="font-bold text-[#1565C0] tabular-nums">
                {totalQty.toLocaleString()} {item.uom}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E3E8F0] dark:border-slate-800 md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
              Quantity per Warehouse
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-md border border-[#E3E8F0] dark:border-slate-800">
              <table className="w-full text-sm">
                <thead className="bg-[#EBF3FC] dark:bg-slate-800 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left">Code</th>
                    <th className="px-3 py-2 text-left">Warehouse</th>
                    <th className="px-3 py-2 text-left">Status</th>
                    <th className="px-3 py-2 text-right">Available Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                  {warehouseStock.map(({ location, qty }) => (
                    <tr key={location.id}>
                      <td className="px-3 py-2 font-mono text-xs font-semibold">
                        {location.code}
                      </td>
                      <td className="px-3 py-2">{location.name}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={location.status} />
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">
                        {qty.toLocaleString()} {item.uom}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-[#E3E8F0] dark:border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
            Movement History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {itemMovements.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No stock movements recorded for this item yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E3E8F0] dark:border-slate-800">
              <table className="w-full text-sm">
                <thead className="bg-[#EBF3FC] dark:bg-slate-800 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left">Date</th>
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">Reference</th>
                    <th className="px-3 py-2 text-left">Warehouse</th>
                    <th className="px-3 py-2 text-right">Qty Change</th>
                    <th className="px-3 py-2 text-right">Balance After</th>
                    <th className="px-3 py-2 text-left">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                  {itemMovements.map((mov) => (
                    <tr key={mov.id}>
                      <td className="px-3 py-2 whitespace-nowrap">{mov.date}</td>
                      <td className="px-3 py-2">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium">
                          {mov.type}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-mono text-xs">{mov.referenceNo}</td>
                      <td className="px-3 py-2">{mov.locationName}</td>
                      <td
                        className={`px-3 py-2 text-right font-semibold tabular-nums ${
                          mov.qtyChange >= 0 ? "text-[#2E7D32]" : "text-[#C62828]"
                        }`}
                      >
                        {mov.qtyChange >= 0 ? `+${mov.qtyChange}` : mov.qtyChange}{" "}
                        {item.uom}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {mov.balanceAfter.toLocaleString()} {item.uom}
                      </td>
                      <td className="px-3 py-2 text-xs text-slate-500">
                        {mov.note || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
