"use client";

import React, { useState } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { Ban } from "lucide-react";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PrintButton, PrintableDocument } from "@/components/common/Letterhead";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  useCancelPurchase,
  useLocations,
  usePurchase,
  useSuppliers,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewPurchasePage() {
  const params = useParams<{ id: string }>();
  const { data: purchase, isLoading, isError } = usePurchase(params.id);
  const { data: suppliers = [] } = useSuppliers();
  const { data: locations = [] } = useLocations();
  const cancelPurchase = useCancelPurchase();

  const [confirmCancel, setConfirmCancel] = useState(false);

  usePageTitle(purchase ? `Purchase ${purchase.invoiceNo}` : "Purchase");

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading purchase...</p>
      </div>
    );
  }

  if (isError || !purchase) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">
          {isError ? "Unable to load purchase record." : "Purchase record not found."}
        </p>
        <Button asChild variant="outline">
          <Link href="/purchases">Back to Purchases</Link>
        </Button>
      </div>
    );
  }

  const supplier = suppliers.find((s) => s.id === purchase.supplierId);
  const location = locations.find((l) => l.id === purchase.locationId);

  const supplierLabel = purchase.supplierName
    ? purchase.supplierCode
      ? `${purchase.supplierCode} — ${purchase.supplierName}`
      : purchase.supplierName
    : supplier
      ? `${supplier.code} — ${supplier.name}`
      : "—";

  const locationLabel = purchase.locationName
    ? purchase.locationCode
      ? `${purchase.locationCode} — ${purchase.locationName}`
      : purchase.locationName
    : location
      ? `${location.code} — ${location.name}`
      : "—";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Purchase ${purchase.invoiceNo}`}
        description={`${purchase.supplierName || supplier?.name || "Supplier"} • ${purchase.date}`}
        backHref="/purchases"
        actions={
          <>
            <StatusBadge status={purchase.status} />
            <PrintButton />
            {purchase.status === "active" && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmCancel(true)}
                className="bg-[#C62828] hover:bg-[#B71C1C]"
              >
                <Ban className="mr-1.5 h-4 w-4" />
                Cancel Purchase
              </Button>
            )}
          </>
        }
      />

      <PrintableDocument
        title="Purchase Record (Goods Received Note)"
        documentNo={purchase.invoiceNo}
        date={purchase.date}
        meta={[
          { label: "Supplier", value: supplierLabel },
          { label: "Warehouse", value: locationLabel },
          { label: "Status", value: purchase.status.toUpperCase() },
          { label: "Supplier Contact", value: supplier?.contactNo || "—" },
        ]}
        note={purchase.note}
        signatures={["Prepared by", "Checked by"]}
      >
        <table className="print-table w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-slate-300 bg-[#EBF3FC] text-xs font-semibold uppercase text-[#0D3C75]">
              <th className="px-3 py-2 text-left w-10">#</th>
              <th className="px-3 py-2 text-left">Item Code</th>
              <th className="px-3 py-2 text-left">Item Name</th>
              <th className="px-3 py-2 text-left">UOM</th>
              <th className="px-3 py-2 text-right">Quantity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {purchase.items.map((line, idx) => (
              <tr key={line.id ?? idx}>
                <td className="px-3 py-2 text-xs text-slate-500 tabular-nums">
                  {idx + 1}
                </td>
                <td className="px-3 py-2 font-mono text-xs">
                  {line.itemCode || "—"}
                </td>
                <td className="px-3 py-2 font-medium">
                  {line.itemName || "—"}
                </td>
                <td className="px-3 py-2">{line.uom || "—"}</td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums">
                  {line.qty.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </PrintableDocument>

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={`Cancel Purchase "${purchase.invoiceNo}"?`}
        description="This will reverse the purchased quantities from warehouse stock."
        confirmLabel="Cancel Purchase"
        variant="danger"
        isLoading={cancelPurchase.isPending}
        onConfirm={async () => {
          try {
            await cancelPurchase.mutateAsync(purchase.id);
          } finally {
            setConfirmCancel(false);
          }
        }}
      />
    </div>
  );
}
