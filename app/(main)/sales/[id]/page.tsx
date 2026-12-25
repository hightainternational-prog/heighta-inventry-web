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
  useCancelSale,
  useCustomers,
  useLocations,
  useSale,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewSalePage() {
  const params = useParams<{ id: string }>();
  const { data: sale, isLoading, isError } = useSale(params.id);
  const { data: customers = [] } = useCustomers();
  const { data: locations = [] } = useLocations();
  const cancelSale = useCancelSale();

  const [confirmCancel, setConfirmCancel] = useState(false);

  usePageTitle(sale ? `Sale ${sale.invoiceNo}` : "Sale");

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading sale...</p>
      </div>
    );
  }

  if (isError || !sale) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">
          {isError ? "Unable to load sale record." : "Sale record not found."}
        </p>
        <Button asChild variant="outline">
          <Link href="/sales">Back to Sales</Link>
        </Button>
      </div>
    );
  }

  const customer = customers.find((c) => c.id === sale.customerId);
  const location = locations.find((l) => l.id === sale.locationId);

  const customerLabel = sale.customerName
    ? sale.customerCode
      ? `${sale.customerCode} — ${sale.customerName}`
      : sale.customerName
    : customer
      ? `${customer.code} — ${customer.name}`
      : "—";

  const locationLabel = sale.locationName
    ? sale.locationCode
      ? `${sale.locationCode} — ${sale.locationName}`
      : sale.locationName
    : location
      ? `${location.code} — ${location.name}`
      : "—";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Sale ${sale.invoiceNo}`}
        description={`${sale.customerName || customer?.name || "Customer"} • ${sale.date}`}
        backHref="/sales"
        actions={
          <>
            <StatusBadge status={sale.status} />
            <PrintButton />
            {sale.status === "active" && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmCancel(true)}
                className="bg-[#C62828] hover:bg-[#B71C1C]"
              >
                <Ban className="mr-1.5 h-4 w-4" />
                Cancel Sale
              </Button>
            )}
          </>
        }
      />

      <PrintableDocument
        title="Sales Dispatch Record"
        documentNo={sale.invoiceNo}
        date={sale.date}
        meta={[
          { label: "Customer", value: customerLabel },
          { label: "Warehouse", value: locationLabel },
          { label: "Status", value: sale.status.toUpperCase() },
          { label: "Customer Contact", value: customer?.contactNo || "—" },
        ]}
        note={sale.note}
        signatures={["Issued by", "Customer / Received by"]}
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
            {sale.items.map((line, idx) => (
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
        title={`Cancel Sale "${sale.invoiceNo}"?`}
        description="This will restore the sold quantities back into warehouse stock."
        confirmLabel="Cancel Sale"
        variant="danger"
        isLoading={cancelSale.isPending}
        onConfirm={async () => {
          try {
            await cancelSale.mutateAsync(sale.id);
          } finally {
            setConfirmCancel(false);
          }
        }}
      />
    </div>
  );
}
