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
  useCancelTransfer,
  useLocations,
  useTransfers,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Transfer } from "@/types/inventory";

interface TransferRow extends Transfer {
  fromLocationName: string;
  toLocationName: string;
  itemCount: number;
}

export default function TransfersPage() {
  usePageTitle("Transfers");

  const router = useRouter();
  const { data: transfers = [], isLoading } = useTransfers();
  const { data: locations = [] } = useLocations();
  const cancelTransfer = useCancelTransfer();

  const [cancelTarget, setCancelTarget] = useState<TransferRow | null>(null);

  const rows: TransferRow[] = useMemo(() => {
    const locMap = new Map(locations.map((l) => [l.id, `${l.code} — ${l.name}`]));

    return transfers.map((t) => ({
      ...t,
      fromLocationName: locMap.get(t.fromLocationId) || "—",
      toLocationName: locMap.get(t.toLocationId) || "—",
      itemCount: t.items.length,
    }));
  }, [transfers, locations]);

  const columns: ColumnDef<TransferRow>[] = [
    {
      accessorKey: "transferNo",
      header: "Transfer No",
      cell: ({ row }) => (
        <Link
          href={`/transfers/${row.original.id}`}
          className="font-mono text-xs font-semibold text-[#1565C0] hover:underline"
        >
          {row.original.transferNo}
        </Link>
      ),
    },
    { accessorKey: "date", header: "Date" },
    { accessorKey: "fromLocationName", header: "From Warehouse" },
    { accessorKey: "toLocationName", header: "To Warehouse" },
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
        const trf = row.original;

        return (
          <div className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/transfers/${trf.id}`)}
              title="View / Print"
              className="h-8 w-8"
            >
              <Eye className="h-4 w-4" />
            </Button>
            {trf.status === "active" && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setCancelTarget(trf)}
                title="Cancel Transfer"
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
        title="Internal Transfers"
        description="Move stock between company warehouses."
        actions={
          <Button
            asChild
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Link href="/transfers/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Transfer
            </Link>
          </Button>
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search transfer no, from/to warehouse..."
        searchKeys={["transferNo", "fromLocationName", "toLocationName"]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        emptyTitle="No transfers recorded"
        emptyAction={
          <Button asChild size="sm">
            <Link href="/transfers/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Transfer
            </Link>
          </Button>
        }
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title={`Cancel Transfer "${cancelTarget?.transferNo}"?`}
        description="This will move stock back from the destination warehouse to the source warehouse."
        confirmLabel="Cancel Transfer"
        variant="danger"
        isLoading={cancelTransfer.isPending}
        onConfirm={async () => {
          if (!cancelTarget) return;

          try {
            await cancelTransfer.mutateAsync(cancelTarget.id);
          } finally {
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
}
