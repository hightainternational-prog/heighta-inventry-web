"use client";

import React, { useMemo, useState } from "react";

import Link from "next/link";

import {
  AlertTriangle,
  ArrowLeftRight,
  Factory,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Warehouse,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useItems,
  useLocations,
  useMovements,
  useProductions,
  usePurchases,
  useSales,
  useStock,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

const DEFAULT_PACKED_THRESHOLD = 5;
const DEFAULT_LOOSE_THRESHOLD = 100;

export default function DashboardPage() {
  usePageTitle("Dashboard");

  const { data: items = [] } = useItems();
  const { data: locations = [] } = useLocations();
  const { data: stock = [] } = useStock();
  const { data: purchases = [] } = usePurchases();
  const { data: sales = [] } = useSales();
  const { data: productions = [] } = useProductions();
  const { data: movements = [] } = useMovements();

  const [lowStockLocationId, setLowStockLocationId] = useState("all");

  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);

  const stats = useMemo(() => {
    const activeItemsCount = items.filter((i) => i.status === "active").length;

    const todaysPurchases = purchases.filter(
      (p) => p.status === "active" && p.date === today
    ).length;

    const todaysSales = sales.filter(
      (s) => s.status === "active" && s.date === today
    ).length;

    const monthlyProductions = productions.filter(
      (p) => p.status === "active" && p.date.startsWith(currentMonth)
    ).length;

    return {
      activeItemsCount,
      todaysPurchases,
      todaysSales,
      monthlyProductions,
    };
  }, [items, purchases, sales, productions, today, currentMonth]);

  const lowStockItems = useMemo(() => {
    return items
      .filter((item) => item.status === "active")
      .map((item) => {
        const currentQty =
          lowStockLocationId === "all"
            ? stock
                .filter((b) => b.itemId === item.id)
                .reduce((sum, b) => sum + b.qty, 0)
            : stock.find(
                (b) =>
                  b.itemId === item.id && b.locationId === lowStockLocationId
              )?.qty ?? 0;

        const threshold =
          item.reorderLevel && item.reorderLevel > 0
            ? item.reorderLevel
            : item.isLoose
              ? DEFAULT_LOOSE_THRESHOLD
              : DEFAULT_PACKED_THRESHOLD;

        return {
          item,
          currentQty,
          threshold,
          isOut: currentQty <= 0,
          isLow: currentQty <= threshold,
        };
      })
      .filter((entry) => entry.isLow)
      .sort((a, b) => a.currentQty - b.currentQty);
  }, [items, stock, lowStockLocationId]);

  const stockByWarehouse = useMemo(() => {
    return locations
      .filter((l) => l.status === "active")
      .map((loc) => {
        const balances = stock.filter(
          (b) => b.locationId === loc.id && b.qty > 0
        );

        const packedCount = balances
          .filter((b) => !items.find((i) => i.id === b.itemId)?.isLoose)
          .reduce((sum, b) => sum + b.qty, 0);

        const looseCount = balances
          .filter((b) => items.find((i) => i.id === b.itemId)?.isLoose)
          .reduce((sum, b) => sum + b.qty, 0);

        return {
          location: loc,
          skuCount: balances.length,
          packedCount,
          looseCount,
        };
      });
  }, [locations, stock, items]);

  const recentMovements = useMemo(() => {
    const itemMap = new Map(items.map((i) => [i.id, i]));
    const locMap = new Map(locations.map((l) => [l.id, l]));

    return movements.slice(0, 10).map((m) => ({
      ...m,
      item: itemMap.get(m.itemId),
      location: locMap.get(m.locationId),
    }));
  }, [movements, items, locations]);

  const statCards = [
    {
      label: "Active Items",
      value: stats.activeItemsCount,
      icon: Package,
      href: "/items",
      color: "text-[#1565C0] bg-[#EBF3FC]",
    },
    {
      label: "Today's Purchases",
      value: stats.todaysPurchases,
      icon: ShoppingCart,
      href: "/purchases",
      color: "text-[#2E7D32] bg-[#E8F5E9]",
    },
    {
      label: "Today's Sales",
      value: stats.todaysSales,
      icon: TrendingUp,
      href: "/sales",
      color: "text-[#B26A00] bg-[#FFF8E1]",
    },
    {
      label: "Productions This Month",
      value: stats.monthlyProductions,
      icon: Factory,
      href: "/production",
      color: "text-[#0D3C75] bg-[#EBF3FC]",
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Quick Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1A2233] dark:text-slate-100">
            Inventory Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time warehouse stock, low stock alerts, daily movements, and production activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href="/purchases/new">
              <Plus className="mr-1 h-3.5 w-3.5" />
              Purchase
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/sales/new">
              <Plus className="mr-1 h-3.5 w-3.5" />
              Sale
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/transfers/new">
              <ArrowLeftRight className="mr-1 h-3.5 w-3.5" />
              Transfer
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/convert/new">
              <RefreshCw className="mr-1 h-3.5 w-3.5" />
              Convert
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/production/new">
              <Factory className="mr-1 h-3.5 w-3.5" />
              Production
            </Link>
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link key={card.label} href={card.href}>
              <Card className="border-[#E3E8F0] dark:border-slate-800 transition-shadow hover:shadow-md">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {card.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#1A2233] dark:text-slate-100 tabular-nums">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg ${card.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Low Stock Items Alert Card */}
      <Card className="border-[#E3E8F0] dark:border-slate-800">
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-100 text-[#B26A00] dark:bg-amber-950/60 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Low Stock Items ({lowStockItems.length})
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Items at or below reorder threshold (default: ≤ {DEFAULT_PACKED_THRESHOLD} packed, ≤ {DEFAULT_LOOSE_THRESHOLD} loose).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={lowStockLocationId}
              onValueChange={setLowStockLocationId}
            >
              <SelectTrigger className="h-8 w-[190px] text-xs">
                <SelectValue placeholder="All Warehouses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Warehouses (Total)</SelectItem>
                {locations
                  .filter((l) => l.status === "active")
                  .map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.code} — {loc.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button asChild variant="outline" size="sm" className="h-8 text-xs">
              <Link href="/stock">Full Stock</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {lowStockItems.length === 0 ? (
            <div className="rounded-md border border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20 px-4 py-5 text-center text-sm text-[#2E7D32] dark:text-emerald-300">
              All active items are above their low-stock thresholds.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[#E3E8F0] dark:border-slate-800">
              <table className="w-full text-xs">
                <thead className="bg-[#EBF3FC] dark:bg-slate-800 font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left">Code</th>
                    <th className="px-3 py-2 text-left">Item</th>
                    <th className="px-3 py-2 text-left">Form</th>
                    <th className="px-3 py-2 text-right">Current Qty</th>
                    <th className="px-3 py-2 text-right">Threshold</th>
                    <th className="px-3 py-2 text-left">Alert</th>
                    <th className="px-3 py-2 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                  {lowStockItems.map(({ item, currentQty, threshold, isOut }) => (
                    <tr
                      key={item.id}
                      className={
                        isOut
                          ? "bg-red-50/50 dark:bg-red-950/20"
                          : "bg-amber-50/40 dark:bg-amber-950/10"
                      }
                    >
                      <td className="px-3 py-2 font-mono font-semibold text-[#0D3C75] dark:text-blue-300">
                        {item.code}
                      </td>
                      <td className="px-3 py-2 font-medium">
                        <Link
                          href={`/items/${item.id}`}
                          className="text-[#1565C0] hover:underline"
                        >
                          {item.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                        {item.isLoose ? "Loose" : "Packed"}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-bold tabular-nums ${
                          isOut ? "text-[#C62828]" : "text-[#B26A00]"
                        }`}
                      >
                        {currentQty.toLocaleString()} {item.uom}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-500 tabular-nums">
                        ≤ {threshold.toLocaleString()} {item.uom}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isOut
                              ? "bg-[#FFEBEE] text-[#C62828] dark:bg-red-950 dark:text-red-300"
                              : "bg-[#FFF8E1] text-[#B26A00] dark:bg-amber-950 dark:text-amber-300"
                          }`}
                        >
                          {isOut ? "Out of Stock" : "Low Stock"}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Link
                          href={item.isLoose ? "/convert/new" : "/purchases/new"}
                          className="font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          {item.isLoose ? "Convert / Restock" : "Purchase"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Stock by Warehouse */}
        <Card className="border-[#E3E8F0] dark:border-slate-800 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
              Stock by Warehouse
            </CardTitle>
            <Link
              href="/stock"
              className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
            >
              View Matrix
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {stockByWarehouse.map(
              ({ location, skuCount, packedCount, looseCount }) => (
                <div
                  key={location.id}
                  className="flex items-center justify-between rounded-lg border border-[#E3E8F0] dark:border-slate-800 p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EBF3FC] dark:bg-slate-800 text-[#1565C0]">
                      <Warehouse className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                        {location.code} — {location.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {skuCount} active SKUs in stock
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs tabular-nums shrink-0 pl-2">
                    <p className="font-semibold text-[#1A2233] dark:text-slate-100">
                      {packedCount.toLocaleString()} packed
                    </p>
                    <p className="text-slate-500">
                      {looseCount.toLocaleString()} loose
                    </p>
                  </div>
                </div>
              )
            )}
          </CardContent>
        </Card>

        {/* Recent Movements */}
        <Card className="border-[#E3E8F0] dark:border-slate-800 lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
              Recent Stock Movements
            </CardTitle>
            <Link
              href="/stock"
              className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Stock Report
            </Link>
          </CardHeader>
          <CardContent>
            {recentMovements.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No recent movements recorded.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-md border border-[#E3E8F0] dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead className="bg-[#EBF3FC] dark:bg-slate-800 font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                    <tr>
                      <th className="px-3 py-2 text-left">Date</th>
                      <th className="px-3 py-2 text-left">Type</th>
                      <th className="px-3 py-2 text-left">Ref</th>
                      <th className="px-3 py-2 text-left">Item</th>
                      <th className="px-3 py-2 text-left">WH</th>
                      <th className="px-3 py-2 text-right">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                    {recentMovements.map((mov) => (
                      <tr key={mov.id}>
                        <td className="px-3 py-2 whitespace-nowrap">{mov.date}</td>
                        <td className="px-3 py-2">
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-medium">
                            {mov.type}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono">{mov.referenceNo}</td>
                        <td className="px-3 py-2 font-medium max-w-[160px] truncate">
                          {mov.item?.name || "—"}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {mov.location?.code || "—"}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-semibold tabular-nums ${
                            mov.qtyChange >= 0
                              ? "text-[#2E7D32]"
                              : "text-[#C62828]"
                          }`}
                        >
                          {mov.qtyChange >= 0 ? `+${mov.qtyChange}` : mov.qtyChange}{" "}
                          {mov.item?.uom || ""}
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
    </div>
  );
}
