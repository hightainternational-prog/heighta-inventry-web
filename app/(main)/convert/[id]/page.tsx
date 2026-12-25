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
  useConversion,
  useLocations,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewConversionPage() {
  const params = useParams<{ id: string }>();

  const { data: conversion, isLoading, isError } = useConversion(params.id);

  const { data: locations = [] } = useLocations();

  const cancelConversion = useCancelConversion();

  const [confirmCancel, setConfirmCancel] = useState(false);

  usePageTitle(
    conversion ? `Conversion ${conversion.conversionNo}` : "Conversion"
  );

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading conversion...</p>
      </div>
    );
  }

  if (isError || !conversion) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">
          {isError
            ? "Unable to load conversion record."
            : "Conversion record not found."}
        </p>
        <Button asChild variant="outline">
          <Link href="/convert">Back to Convert</Link>
        </Button>
      </div>
    );
  }

  const location = locations.find((l) => l.id === conversion.locationId);

  const locationLabel = conversion.locationName
    ? conversion.locationCode
      ? `${conversion.locationCode} — ${conversion.locationName}`
      : conversion.locationName
    : location
      ? `${location.code} — ${location.name}`
      : conversion.locationCode || "—";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Conversion ${conversion.conversionNo}`}
        description={`${conversion.locationCode || location?.code || "—"} • ${conversion.date}`}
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
          { label: "Warehouse", value: locationLabel },
          {
            label: "Direction",
            value:
              conversion.direction === "pack_to_loose"
                ? "Pack -> Loose"
                : "Loose -> Pack",
          },
          {
            label: "Factor Used",
            value: conversion.factorUsed ?? "—",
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
              <td className="px-3 py-2 font-mono text-xs">
                {conversion.fromItemCode || "—"}
              </td>
              <td className="px-3 py-2 font-medium">
                {conversion.fromItemName || "—"}
              </td>
              <td className="px-3 py-2">{conversion.fromUom || "—"}</td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums">
                -{conversion.fromQtyStr ?? conversion.fromQty}
              </td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-semibold text-[#2E7D32]">
                IN (Target)
              </td>
              <td className="px-3 py-2 font-mono text-xs">
                {conversion.toItemCode || "—"}
              </td>
              <td className="px-3 py-2 font-medium">
                {conversion.toItemName || "—"}
              </td>
              <td className="px-3 py-2">{conversion.toUom || "—"}</td>
              <td className="px-3 py-2 text-right font-semibold tabular-nums">
                +{conversion.toQtyStr ?? conversion.toQty}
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
