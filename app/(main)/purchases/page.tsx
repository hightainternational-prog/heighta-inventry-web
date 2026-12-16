"use client";

import React, { useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import type { ColumnDef } from "@tanstack/react-table";
import { Ban, Eye, Plus } from "lucide-react";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable } from "@/components/common/table/InventoryDataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCancelPurchase,
  useLocations,
  usePurchases,
  useSuppliers,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Purchase } from "@/types/inventory";

interface PurchaseRow extends Purchase {
  supplierName: string;
  locationName: string;
  itemCount: number;
}

export default function PurchasesPage() {
  usePageTitle("Purchases");

  const router = useRouter();
  const { data: purchases = [], isLoading } = usePurchases();
  const { data: suppliers = [] } = useSuppliers();
  const { data: locations = [] } = useLocations();
  const cancelPurchase = useCancelPurchase();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [cancelTarget, setCancelTarget] = useState<PurchaseRow | null>(null);

  const rows: PurchaseRow[] = useMemo(() => {
    const supMap = new Map(suppliers.map((s) => [s.id, s.name]));
    const locMap = new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`]));

    return purchases
      .filter((p) => {
        if (fromDate && p.date < fromDate) return false;
        if (toDate && p.date > toDate) return false;

        return true;
      })
      .map((p) => ({
        ...p,
        supplierName: supMap.get(p.supplierId) || "—",
        locationName: locMap.get(p.locationId) || "—",
        itemCount: p.items.length,
      }));
  }, [purchases, suppliers, locations, fromDate, toDate]);

  const columns: ColumnDef<PurchaseRow>[] = [
    {
      accessorKey: "invoiceNo",
      header: "Invoice No",
      cell: ({ row }) => (
        <Link
          href={`/purchases/${row.original.id}`}
          className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
        >
          {row.original.invoiceNo}
        </Link>
      ),
    },
    { accessorKey: "date", header: "Date" },
    { accessorKey: "supplierName", header: "Supplier" },
    { accessorKey: "locationName", header: "Warehouse" },
    {
      accessorKey: "itemCount",
      header: "Lines",
      meta: { align: "right" },
      cell: ({ row }) => <span className="tabular-nums">{row.original.itemCount}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "Actions",
      meta: { align: "right" },
      enableSorting: false,
      cell: ({ row }) => {
        const pur = row.original;

        return (
          <div className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/purchases/${pur.id}`)}
              title="View / Print"
              className="h-8 w-8"
            >
              <Eye className="h-4 w-4" />
            </Button>
            {pur.status === "active" && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setCancelTarget(pur)}
                title="Cancel Purchase"
                className="h-8 w-8 text-[#C62828] hover:bg-red-50"
              >
                <Ban className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Purchases"
        description="Goods received from suppliers into warehouses."
        actions={
          <Button
            asChild
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/purchases/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Purchase
            </Link>
          </Button>
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search invoice no, supplier, warehouse..."
        searchKeys={["invoiceNo", "supplierName", "locationName"]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        extraFilters={
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 w-36"
              aria-label="From date"
            />
            <span className="text-xs text-slate-400">to</span>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 w-36"
              aria-label="To date"
            />
          </div>
        }
        emptyTitle="No purchases recorded"
        emptyAction={
          <Button asChild size="sm">
            <Link href="/purchases/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Purchase
            </Link>
          </Button>
        }
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title={`Cancel Purchase "${cancelTarget?.invoiceNo}"?`}
        description="This will deduct the purchased quantities back out of warehouse stock."
        confirmLabel="Cancel Purchase"
        variant="danger"
        isLoading={cancelPurchase.isPending}
        onConfirm={async () => {
          if (!cancelTarget) return;

          try {
            await cancelPurchase.mutateAsync(cancelTarget.id);
          } finally {
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
}
