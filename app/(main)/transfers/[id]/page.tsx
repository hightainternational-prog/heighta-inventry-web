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
  useCancelTransfer,
  useItems,
  useLocations,
  useTransfers,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewTransferPage() {
  const params = useParams<{ id: string }>();
  const { data: transfers = [] } = useTransfers();
  const { data: locations = [] } = useLocations();
  const { data: items = [] } = useItems();
  const cancelTransfer = useCancelTransfer();

  const [confirmCancel, setConfirmCancel] = useState(false);

  const transfer = transfers.find((t) => t.id === params.id);

  usePageTitle(transfer ? `Transfer ${transfer.transferNo}` : "Transfer");

  if (!transfer) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Transfer record not found.</p>
        <Button asChild variant="outline">
          <Link href="/transfers">Back to Transfers</Link>
        </Button>
      </div>
    );
  }

  const fromLoc = locations.find((l) => l.id === transfer.fromLocationId);
  const toLoc = locations.find((l) => l.id === transfer.toLocationId);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Transfer ${transfer.transferNo}`}
        description={`${fromLoc?.code || "—"} → ${toLoc?.code || "—"} • ${transfer.date}`}
        backHref="/transfers"
        actions={
          <>
            <StatusBadge status={transfer.status} />
            <PrintButton />
            {transfer.status === "active" && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmCancel(true)}
                className="bg-[#C62828] hover:bg-[#B71C1C]"
              >
                <Ban className="mr-1.5 h-4 w-4" />
                Cancel Transfer
              </Button>
            )}
          </>
        }
      />

      <PrintableDocument
        title="Internal Transfer Note"
        documentNo={transfer.transferNo}
        date={transfer.date}
        meta={[
          {
            label: "From Warehouse",
            value: fromLoc ? `${fromLoc.code} — ${fromLoc.name}` : "—",
          },
          {
            label: "To Warehouse",
            value: toLoc ? `${toLoc.code} — ${toLoc.name}` : "—",
          },
          { label: "Status", value: transfer.status.toUpperCase() },
        ]}
        note={transfer.note}
        signatures={["Issued by", "Received by"]}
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
            {transfer.items.map((line, idx) => {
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
        title={`Cancel Transfer "${transfer.transferNo}"?`}
        description="This will revert stock back to the source warehouse."
        confirmLabel="Cancel Transfer"
        variant="danger"
        isLoading={cancelTransfer.isPending}
        onConfirm={async () => {
          try {
            await cancelTransfer.mutateAsync(transfer.id);
          } finally {
            setConfirmCancel(false);
          }
        }}
      />
    </div>
  );
}
