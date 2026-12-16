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
  useCancelConversion,
  useConversions,
  useItems,
  useLocations,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Conversion } from "@/types/inventory";

interface ConversionRow extends Conversion {
  locationName: string;
  fromItemLabel: string;
  toItemLabel: string;
  directionLabel: string;
}

export default function ConvertPage() {
  usePageTitle("Convert");

  const router = useRouter();
  const { data: conversions = [], isLoading } = useConversions();
  const { data: items = [] } = useItems();
  const { data: locations = [] } = useLocations();
  const cancelConversion = useCancelConversion();

  const [cancelTarget, setCancelTarget] = useState<ConversionRow | null>(null);

  const rows: ConversionRow[] = useMemo(() => {
    const itemMap = new Map(items.map((i) => [i.id, i]));
    const locMap = new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`]));

    return conversions.map((c) => {
      const fromItem = itemMap.get(c.fromItemId);
      const toItem = itemMap.get(c.toItemId);

      return {
        ...c,
        locationName: locMap.get(c.locationId) || "—",
        fromItemLabel: fromItem
          ? `${c.fromQty} ${fromItem.uom} ${fromItem.name}`
          : String(c.fromQty),
        toItemLabel: toItem
          ? `${c.toQty} ${toItem.uom} ${toItem.name}`
          : String(c.toQty),
        directionLabel:
          c.direction === "pack_to_loose" ? "Pack → Loose" : "Loose → Pack",
      };
    });
  }, [conversions, items, locations]);

  const columns: ColumnDef<ConversionRow>[] = [
    {
      accessorKey: "conversionNo",
      header: "Conversion No",
      cell: ({ row }) => (
        <Link
          href={`/convert/${row.original.id}`}
          className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
        >
          {row.original.conversionNo}
        </Link>
      ),
    },
    { accessorKey: "date", header: "Date" },
    { accessorKey: "locationName", header: "Warehouse" },
    { accessorKey: "directionLabel", header: "Direction" },
    { accessorKey: "fromItemLabel", header: "From" },
    { accessorKey: "toItemLabel", header: "To" },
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
        const cnv = row.original;

        return (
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
        );
      },
    },
  ];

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

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search conversion no, warehouse, or items..."
        searchKeys={[
          "conversionNo",
          "locationName",
          "fromItemLabel",
          "toItemLabel",
        ]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        emptyTitle="No conversions recorded"
        emptyAction={
          <Button asChild size="sm">
            <Link href="/convert/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Conversion
            </Link>
          </Button>
        }
      />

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
