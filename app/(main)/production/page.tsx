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
import {
  useCancelProduction,
  useItems,
  useLocations,
  useProductions,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Production } from "@/types/inventory";

interface ProductionRow extends Production {
  outputItemName: string;
  outputUom: string;
  locationName: string;
}

export default function ProductionPage() {
  usePageTitle("Production (BOM)");

  const router = useRouter();
  const { data: productions = [], isLoading } = useProductions();
  const { data: items = [] } = useItems();
  const { data: locations = [] } = useLocations();
  const cancelProduction = useCancelProduction();

  const [cancelTarget, setCancelTarget] = useState<ProductionRow | null>(null);

  const rows: ProductionRow[] = useMemo(() => {
    const itemMap = new Map(items.map((i) => [i.id, i]));
    const locMap = new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`]));

    return productions.map((p) => {
      const out = itemMap.get(p.outputItemId);

      return {
        ...p,
        outputItemName: out?.name || "—",
        outputUom: out?.uom || "",
        locationName: locMap.get(p.locationId) || "—",
      };
    });
  }, [productions, items, locations]);

  const columns: ColumnDef<ProductionRow>[] = [
    {
      accessorKey: "jcNo",
      header: "JC No",
      cell: ({ row }) => (
        <Link
          href={`/production/${row.original.id}`}
          className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
        >
          {row.original.jcNo}
        </Link>
      ),
    },
    { accessorKey: "date", header: "Date" },
    { accessorKey: "locationName", header: "Warehouse" },
    { accessorKey: "outputItemName", header: "Output Item" },
    {
      accessorKey: "outputQty",
      header: "Output Qty",
      meta: { align: "right" },
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums">
          {row.original.outputQty.toLocaleString()} {row.original.outputUom}
        </span>
      ),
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
        const prd = row.original;

        return (
          <div className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/production/${prd.id}`)}
              title="View / Print Job Card"
              className="h-8 w-8"
            >
              <Eye className="h-4 w-4" />
            </Button>
            {prd.status === "active" && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setCancelTarget(prd)}
                title="Cancel Production"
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
        title="Production (BOM)"
        description="Manufacture finished blends from loose raw chemical stock."
        actions={
          <Button
            asChild
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/production/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Production
            </Link>
          </Button>
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search by JC no, output item, or warehouse..."
        searchKeys={["jcNo", "outputItemName", "locationName"]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        emptyTitle="No production job cards"
        emptyAction={
          <Button asChild size="sm">
            <Link href="/production/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Production
            </Link>
          </Button>
        }
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title={`Cancel Job Card "${cancelTarget?.jcNo}"?`}
        description="This will deduct the produced output item and restore the consumed loose inputs."
        confirmLabel="Cancel Production"
        variant="danger"
        isLoading={cancelProduction.isPending}
        onConfirm={async () => {
          if (!cancelTarget) return;

          try {
            await cancelProduction.mutateAsync(cancelTarget.id);
          } finally {
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
}
