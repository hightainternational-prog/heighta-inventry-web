"use client";

import React from "react";

import Link from "next/link";

import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  Factory,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Users,
  Warehouse,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboardSummary } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function DashboardPage() {
  usePageTitle("Dashboard");

  const { data: summary, isLoading, isError } = useDashboardSummary();

  const totals = summary?.totals ?? {
    activeItems: 0,
    activeLocations: 0,
    activeSuppliers: 0,
    activeCustomers: 0,
  };

  const docs = summary?.documentsLast30Days ?? {
    purchases: 0,
    sales: 0,
    transfers: 0,
    conversions: 0,
    productions: 0,
  };

  const stockByLocation = summary?.stockByLocation ?? [];
  const recentMovements = summary?.recentMovements ?? [];
  const lowStocks = summary?.lowStocks ?? [];

  const totalCards = [
    {
      label: "Active Items",
      value: totals.activeItems,
      icon: Package,
      href: "/items",
      color: "text-[#1565C0] bg-[#EBF3FC]",
    },
    {
      label: "Active Locations",
      value: totals.activeLocations,
      icon: Warehouse,
      href: "/settings/locations",
      color: "text-[#0D3C75] bg-[#EBF3FC]",
    },
    {
      label: "Active Suppliers",
      value: totals.activeSuppliers,
      icon: Building2,
      href: "/suppliers",
      color: "text-[#2E7D32] bg-[#E8F5E9]",
    },
    {
      label: "Active Customers",
      value: totals.activeCustomers,
      icon: Users,
      href: "/customers",
      color: "text-[#B26A00] bg-[#FFF8E1]",
    },
  ];

  const docCards = [
    {
      label: "Purchases",
      value: docs.purchases,
      icon: ShoppingCart,
      href: "/purchases",
      color: "text-[#2E7D32]",
    },
    {
      label: "Sales",
      value: docs.sales,
      icon: TrendingUp,
      href: "/sales",
      color: "text-[#B26A00]",
    },
    {
      label: "Transfers",
      value: docs.transfers,
      icon: ArrowLeftRight,
      href: "/transfers",
      color: "text-[#1565C0]",
    },
    {
      label: "Conversions",
      value: docs.conversions,
      icon: RefreshCw,
      href: "/convert",
      color: "text-[#0D3C75]",
    },
    {
      label: "Productions",
      value: docs.productions,
      icon: Factory,
      href: "/production",
      color: "text-[#6A1B9A]",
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
            Real-time warehouse summary, 30-day document activity, and recent stock movements.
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

      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading dashboard summary...</p>
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
          <p className="text-sm font-medium text-[#C62828]">
            Unable to load dashboard summary.
          </p>
        </div>
      ) : (
        <>
          {/* Totals Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {totalCards.map((card) => {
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

          {/* Documents Last 30 Days */}
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Documents (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {docCards.map((card) => {
                const Icon = card.icon;

                return (
                  <Link
                    key={card.label}
                    href={card.href}
                    className="rounded-lg border border-[#E3E8F0] dark:border-slate-800 p-4 transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {card.label}
                      </span>
                      <Icon className={`h-4 w-4 ${card.color}`} />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-[#1A2233] dark:text-slate-100 tabular-nums">
                      {card.value}
                    </p>
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Stock by Location */}
            <Card className="border-[#E3E8F0] dark:border-slate-800 lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                  Stock by Warehouse
                </CardTitle>
                <Link
                  href="/stock"
                  className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  View Stock
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {stockByLocation.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No active warehouse stock data.
                  </p>
                ) : (
                  stockByLocation.map((loc) => (
                    <div
                      key={loc.locationId}
                      className="flex items-center justify-between rounded-lg border border-[#E3E8F0] dark:border-slate-800 p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EBF3FC] dark:bg-slate-800 text-[#1565C0]">
                          <Warehouse className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                            {loc.code} — {loc.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Warehouse balance
                          </p>
                        </div>
                      </div>
                      <div className="text-right text-xs tabular-nums shrink-0 pl-2">
                        <p className="text-sm font-bold text-[#1565C0] dark:text-blue-400">
                          {loc.itemsInStock}
                        </p>
                        <p className="text-slate-500">items in stock</p>
                      </div>
                    </div>
                  ))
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
                  href="/stock-movements"
                  className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  View All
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
                          <th className="px-3 py-2 text-left">Item</th>
                          <th className="px-3 py-2 text-left">WH</th>
                          <th className="px-3 py-2 text-right">Qty Change</th>
                          <th className="px-3 py-2 text-right">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                        {recentMovements.map((mov) => {
                          const isPositive = Number(mov.qtyChange) >= 0;

                          const displayChange =
                            isPositive && !mov.qtyChange.startsWith("+")
                              ? `+${mov.qtyChange}`
                              : mov.qtyChange;

                          return (
                            <tr key={mov.id}>
                              <td className="px-3 py-2 whitespace-nowrap">
                                {mov.date}
                              </td>
                              <td className="px-3 py-2">
                                <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-medium">
                                  {mov.type}
                                </span>
                              </td>
                              <td className="px-3 py-2 font-medium max-w-[180px] truncate">
                                {mov.itemCode ? `${mov.itemCode} — ` : ""}
                                {mov.itemName || "—"}
                              </td>
                              <td className="px-3 py-2 font-mono">
                                {mov.locationCode || "—"}
                              </td>
                              <td
                                className={`px-3 py-2 text-right font-semibold tabular-nums ${
                                  isPositive
                                    ? "text-[#2E7D32]"
                                    : "text-[#C62828]"
                                }`}
                              >
                                {displayChange}
                              </td>
                              <td className="px-3 py-2 text-right tabular-nums">
                                {mov.balanceAfter}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Low Stock Alerts */}
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                <AlertTriangle className="h-4 w-4 text-[#B26A00]" />
                Low Stock Alerts
              </CardTitle>
              <Link
                href="/items"
                className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
              >
                View Items
              </Link>
            </CardHeader>
            <CardContent>
              {lowStocks.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  All items are above their low stock thresholds.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border border-[#E3E8F0] dark:border-slate-800">
                  <table className="w-full text-xs">
                    <thead className="bg-[#EBF3FC] dark:bg-slate-800 font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-left">Item Code</th>
                        <th className="px-3 py-2 text-left">Item Name</th>
                        <th className="px-3 py-2 text-left">UOM</th>
                        <th className="px-3 py-2 text-right">Current Qty</th>
                        <th className="px-3 py-2 text-right">Alert Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                      {lowStocks.map((item) => (
                        <tr key={item.itemId}>
                          <td className="px-3 py-2 font-mono font-medium">
                            <Link
                              href={`/items/${item.itemId}/edit`}
                              className="text-[var(--brand-primary)] hover:underline"
                            >
                              {item.itemCode}
                            </Link>
                          </td>
                          <td className="px-3 py-2 font-medium">
                            {item.itemName}
                          </td>
                          <td className="px-3 py-2">{item.uom}</td>
                          <td className="px-3 py-2 text-right font-semibold tabular-nums text-[#C62828]">
                            {item.totalQty}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                            {item.threshold}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
