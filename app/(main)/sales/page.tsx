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
  useCancelSale,
  useCustomers,
  useLocations,
  useSales,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Sale } from "@/types/inventory";

interface SaleRow extends Sale {
  customerName: string;
  locationName: string;
  itemCount: number;
}

export default function SalesPage() {
  usePageTitle("Sales");

  const router = useRouter();
  const { data: sales = [], isLoading } = useSales();
  const { data: customers = [] } = useCustomers();
  const { data: locations = [] } = useLocations();
  const cancelSale = useCancelSale();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [cancelTarget, setCancelTarget] = useState<SaleRow | null>(null);

  const rows: SaleRow[] = useMemo(() => {
    const cusMap = new Map(customers.map((c) => [c.id, c.name]));
    const locMap = new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`]));

    return sales
      .filter((s) => {
        if (fromDate && s.date < fromDate) return false;
        if (toDate && s.date > toDate) return false;

        return true;
      })
      .map((s) => ({
        ...s,
        customerName: cusMap.get(s.customerId) || "—",
        locationName: locMap.get(s.locationId) || "—",
        itemCount: s.items.length,
      }));
  }, [sales, customers, locations, fromDate, toDate]);

  const columns: ColumnDef<SaleRow>[] = [
    {
      accessorKey: "invoiceNo",
      header: "Invoice No",
      cell: ({ row }) => (
        <Link
          href={`/sales/${row.original.id}`}
          className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
        >
          {row.original.invoiceNo}
        </Link>
      ),
    },
    { accessorKey: "date", header: "Date" },
    { accessorKey: "customerName", header: "Customer" },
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
        const sale = row.original;

        return (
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
        );
      },
    },
  ];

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

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search invoice no, customer, warehouse..."
        searchKeys={["invoiceNo", "customerName", "locationName"]}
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
        emptyTitle="No sales recorded"
        emptyAction={
          <Button asChild size="sm">
            <Link href="/sales/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Sale
            </Link>
          </Button>
        }
      />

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
