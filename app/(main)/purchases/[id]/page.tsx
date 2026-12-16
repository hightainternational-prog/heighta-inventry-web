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
  useItems,
  useLocations,
  usePurchases,
  useSuppliers,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewPurchasePage() {
  const params = useParams<{ id: string }>();
  const { data: purchases = [] } = usePurchases();
  const { data: suppliers = [] } = useSuppliers();
  const { data: locations = [] } = useLocations();
  const { data: items = [] } = useItems();
  const cancelPurchase = useCancelPurchase();

  const [confirmCancel, setConfirmCancel] = useState(false);

  const purchase = purchases.find((p) => p.id === params.id);

  usePageTitle(purchase ? `Purchase ${purchase.invoiceNo}` : "Purchase");

  if (!purchase) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Purchase record not found.</p>
        <Button asChild variant="outline">
          <Link href="/purchases">Back to Purchases</Link>
        </Button>
      </div>
    );
  }

  const supplier = suppliers.find((s) => s.id === purchase.supplierId);
  const location = locations.find((l) => l.id === purchase.locationId);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Purchase ${purchase.invoiceNo}`}
        description={`${supplier?.name || "Supplier"} • ${purchase.date}`}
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
          { label: "Supplier", value: supplier ? `${supplier.code} — ${supplier.name}` : "—" },
          { label: "Warehouse", value: location ? `${location.code} — ${location.name}` : "—" },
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
            {purchase.items.map((line, idx) => {
              const item = items.find((i) => i.id === line.itemId);

              return (
                <tr key={idx}>
                  <td className="px-3 py-2 text-xs text-slate-500 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{item?.code || "—"}</td>
                  <td className="px-3 py-2 font-medium">{item?.name || "—"}</td>
                  <td className="px-3 py-2">{item?.uom || "—"}</td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">
                    {line.qty.toLocaleString()}
                  </td>
                </tr>
              );
            })}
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
