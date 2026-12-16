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
  useCancelProduction,
  useItems,
  useLocations,
  useProductions,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewProductionPage() {
  const params = useParams<{ id: string }>();
  const { data: productions = [] } = useProductions();
  const { data: items = [] } = useItems();
  const { data: locations = [] } = useLocations();
  const cancelProduction = useCancelProduction();

  const [confirmCancel, setConfirmCancel] = useState(false);

  const production = productions.find((p) => p.id === params.id);

  usePageTitle(production ? `Job Card ${production.jcNo}` : "Production");

  if (!production) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Production job card not found.</p>
        <Button asChild variant="outline">
          <Link href="/production">Back to Production</Link>
        </Button>
      </div>
    );
  }

  const location = locations.find((l) => l.id === production.locationId);
  const outputItem = items.find((i) => i.id === production.outputItemId);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={`Job Card ${production.jcNo}`}
        description={`${outputItem?.name || "Output"} • ${production.outputQty} ${outputItem?.uom || ""}`}
        backHref="/production"
        actions={
          <>
            <StatusBadge status={production.status} />
            <PrintButton />
            {production.status === "active" && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmCancel(true)}
                className="bg-[#C62828] hover:bg-[#B71C1C]"
              >
                <Ban className="mr-1.5 h-4 w-4" />
                Cancel Production
              </Button>
            )}
          </>
        }
      />

      <PrintableDocument
        title="Production Job Card (BOM)"
        documentNo={production.jcNo}
        date={production.date}
        meta={[
          {
            label: "Warehouse",
            value: location ? `${location.code} — ${location.name}` : "—",
          },
          {
            label: "Output Item",
            value: outputItem
              ? `${outputItem.code} — ${outputItem.name}`
              : "—",
          },
          {
            label: "Output Quantity",
            value: `${production.outputQty.toLocaleString()} ${outputItem?.uom || ""}`,
          },
          { label: "Status", value: production.status.toUpperCase() },
        ]}
        note={production.note}
        signatures={["Prepared by", "Checked by"]}
      >
        <table className="print-table w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-slate-300 bg-[#EBF3FC] text-xs font-semibold uppercase text-[#0D3C75]">
              <th className="px-3 py-2 text-left w-10">#</th>
              <th className="px-3 py-2 text-left">Material Code</th>
              <th className="px-3 py-2 text-left">Material Used</th>
              <th className="px-3 py-2 text-left">UOM</th>
              <th className="px-3 py-2 text-right">Qty / Unit</th>
              <th className="px-3 py-2 text-right">Total Used</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {production.inputs.map((line, idx) => {
              const item = items.find((i) => i.id === line.itemId);

              return (
                <tr key={idx}>
                  <td className="px-3 py-2 text-xs text-slate-500 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{item?.code || "—"}</td>
                  <td className="px-3 py-2 font-medium">{item?.name || "—"}</td>
                  <td className="px-3 py-2">{item?.uom || "—"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {line.qtyPerUnit}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">
                    {line.totalQty.toLocaleString()}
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
        title={`Cancel Job Card "${production.jcNo}"?`}
        description="This will remove the produced output and restore the consumed loose raw materials."
        confirmLabel="Cancel Production"
        variant="danger"
        isLoading={cancelProduction.isPending}
        onConfirm={async () => {
          try {
            await cancelProduction.mutateAsync(production.id);
          } finally {
            setConfirmCancel(false);
          }
        }}
      />
    </div>
  );
}
