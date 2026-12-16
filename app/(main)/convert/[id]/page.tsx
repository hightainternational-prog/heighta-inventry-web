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
  useCancelConversion,
  useConversions,
  useItems,
  useLocations,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewConversionPage() {
  const params = useParams<{ id: string }>();
  const { data: conversions = [] } = useConversions();
  const { data: items = [] } = useItems();
  const { data: locations = [] } = useLocations();
  const cancelConversion = useCancelConversion();

  const [confirmCancel, setConfirmCancel] = useState(false);

  const conversion = conversions.find((c) => c.id === params.id);

  usePageTitle(
    conversion ? `Conversion ${conversion.conversionNo}` : "Conversion"
  );

  if (!conversion) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Conversion record not found.</p>
        <Button asChild variant="outline">
          <Link href="/convert">Back to Convert</Link>
        </Button>
      </div>
    );
  }

  const location = locations.find((l) => l.id === conversion.locationId);
  const fromItem = items.find((i) => i.id === conversion.fromItemId);
  const toItem = items.find((i) => i.id === conversion.toItemId);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Conversion ${conversion.conversionNo}`}
        description={`${location?.code || "—"} • ${conversion.date}`}
        backHref="/convert"
        actions={
          <>
            <StatusBadge status={conversion.status} />
            <PrintButton />
            {conversion.status === "active" && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmCancel(true)}
                className="bg-[#C62828] hover:bg-[#B71C1C]"
              >
                <Ban className="mr-1.5 h-4 w-4" />
                Cancel Conversion
              </Button>
            )}
          </>
        }
      />

      <PrintableDocument
        title="Conversion Note"
        documentNo={conversion.conversionNo}
        date={conversion.date}
        meta={[
          {
            label: "Warehouse",
            value: location ? `${location.code} — ${location.name}` : "—",
          },
          {
            label: "Direction",
            value:
              conversion.direction === "pack_to_loose"
                ? "Pack -> Loose"
                : "Loose -> Pack",
          },
          { label: "Status", value: conversion.status.toUpperCase() },
        ]}
        note={conversion.note}
        signatures={["Prepared by", "Checked by"]}
      >
        <table className="print-table w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-slate-300 bg-[#EBF3FC] text-xs font-semibold uppercase text-[#0D3C75]">
              <th className="px-3 py-2 text-left">Movement</th>
              <th className="px-3 py-2 text-left">Item Code</th>
              <th className="px-3 py-2 text-left">Item Name</th>
              <th className="px-3 py-2 text-left">UOM</th>
              <th className="px-3 py-2 text-right">Quantity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="px-3 py-2 font-semibold text-[#C62828]">
                OUT (Source)
              </td>
              <td className="px-3 py-2 font-mono text-xs">{fromItem?.code || "—"}</td>
              <td className="px-3 py-2 font-medium">{fromItem?.name || "—"}</td>
              <td className="px-3 py-2">{fromItem?.uom || "—"}</td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums">
                -{conversion.fromQty.toLocaleString()}
              </td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-semibold text-[#2E7D32]">
                IN (Target)
              </td>
              <td className="px-3 py-2 font-mono text-xs">{toItem?.code || "—"}</td>
              <td className="px-3 py-2 font-medium">{toItem?.name || "—"}</td>
              <td className="px-3 py-2">{toItem?.uom || "—"}</td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums">
                +{conversion.toQty.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </PrintableDocument>

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={`Cancel Conversion "${conversion.conversionNo}"?`}
        description="This will revert converted target stock back to the source item."
        confirmLabel="Cancel Conversion"
        variant="danger"
        isLoading={cancelConversion.isPending}
        onConfirm={async () => {
          try {
            await cancelConversion.mutateAsync(conversion.id);
          } finally {
            setConfirmCancel(false);
          }
        }}
      />
    </div>
  );
}
