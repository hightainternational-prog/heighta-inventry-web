"use client";

import React, { useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Plus, Power } from "lucide-react";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable } from "@/components/common/table/InventoryDataTable";
import { Button } from "@/components/ui/button";
import {
  useBrands,
  useChemicals,
  useItems,
  useStock,
  useToggleItemStatus,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Item } from "@/types/inventory";

interface ItemRow extends Item {
  chemicalName: string;
  brandName: string;
  totalQty: number;
}

export default function ItemsPage() {
  usePageTitle("Items");

  const router = useRouter();
  const { data: items = [], isLoading } = useItems();
  const { data: chemicals = [] } = useChemicals();
  const { data: brands = [] } = useBrands();
  const { data: stock = [] } = useStock();
  const toggleStatus = useToggleItemStatus();

  const [toggleTarget, setToggleTarget] = useState<ItemRow | null>(null);

  const rows: ItemRow[] = useMemo(() => {
    const chemMap = new Map(chemicals.map((c) => [c.id, c.name]));
    const brandMap = new Map(brands.map((b) => [b.id, b.name]));

    return items.map((item) => {
      const totalQty = stock
        .filter((s) => s.itemId === item.id)
        .reduce((sum, s) => sum + s.qty, 0);

      return {
        ...item,
        chemicalName: chemMap.get(item.chemicalId) || "—",
        brandName: item.brandId ? brandMap.get(item.brandId) || "—" : "—",
        totalQty,
      };
    });
  }, [items, chemicals, brands, stock]);

  const columns: ColumnDef<ItemRow>[] = [
    {
      accessorKey: "code",
      header: "Code",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-[#0D3C75] dark:text-blue-300">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <Link
          href={`/items/${row.original.id}`}
          className="font-medium text-[#1565C0] hover:underline"
        >
          {row.original.name}
        </Link>
      ),
    },
    { accessorKey: "chemicalName", header: "Chemical" },
    { accessorKey: "brandName", header: "Brand" },
    { accessorKey: "uom", header: "UOM" },
    {
      accessorKey: "packSize",
      header: "Pack Size",
      meta: { align: "right" },
      cell: ({ row }) => (
        <span>
          {row.original.packSize !== null && row.original.packUnit
            ? `${row.original.packSize} ${row.original.packUnit}`
            : "—"}
        </span>
      ),
    },
    {
      accessorKey: "isLoose",
      header: "Type",
      cell: ({ row }) =>
        row.original.isLoose ? (
          <span className="inline-flex rounded bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 text-xs font-medium text-[#B26A00] dark:text-amber-300">
            Loose
          </span>
        ) : row.original.looseEquivalent ? (
          <span className="inline-flex rounded bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-xs font-medium text-[#1565C0] dark:text-blue-300">
            Packed ({row.original.looseEquivalent} L/kg)
          </span>
        ) : (
          <span className="inline-flex rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            Packed
          </span>
        ),
    },
    {
      accessorKey: "totalQty",
      header: "Total Qty",
      meta: { align: "right" },
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums">
          {row.original.totalQty.toLocaleString()} {row.original.uom}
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
        const item = row.original;

        return (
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
              onClick={() => router.push(`/items/${item.id}/edit`)}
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
              title={item.status === "active" ? "Deactivate" : "Activate"}
              className={
                item.status === "active"
                  ? "h-8 w-8 text-[#C62828] hover:bg-red-50"
                  : "h-8 w-8 text-[#2E7D32] hover:bg-emerald-50"
              }
            >
              <Power className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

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

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search by code, name, chemical, or brand..."
        searchKeys={["code", "name", "chemicalName", "brandName"]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ]}
        emptyTitle="No items found"
        emptyAction={
          <Button asChild size="sm">
            <Link href="/items/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Item
            </Link>
          </Button>
        }
      />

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
        confirmLabel={toggleTarget?.status === "active" ? "Deactivate" : "Activate"}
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
