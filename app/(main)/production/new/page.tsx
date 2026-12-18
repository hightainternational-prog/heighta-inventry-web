"use client";

import React, { useMemo } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AlertTriangle, Plus, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateProduction,
  useItems,
  useLocations,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useBomDraftStore } from "@/store/bomDraftStore";
import { useInventoryStore } from "@/store/inventoryStore";
import { cn } from "@/lib/utils";

export default function NewProductionPage() {
  usePageTitle("New Production (BOM)");

  const router = useRouter();
  const { data: locations = [] } = useLocations();
  const { data: items = [] } = useItems();
  const stock = useInventoryStore((s) => s.stock);
  const createProduction = useCreateProduction();

  // Persistent BOM draft so navigating to /convert and back preserves every field
  const {
    date,
    jcNo,
    locationId,
    outputItemId,
    outputQty,
    note,
    inputs,
    setDraft,
    resetDraft,
  } = useBomDraftStore();

  const activeItems = useMemo(
    () => items.filter((i) => i.status === "active"),
    [items]
  );

  // Inputs must be loose items only
  const looseItemOptions = useMemo(
    () =>
      activeItems
        .filter((i) => i.isLoose && i.id !== outputItemId)
        .map((i) => ({
          value: i.id,
          label: `${i.code} — ${i.name}`,
          sublabel: `UOM: ${i.uom}`,
        })),
    [activeItems, outputItemId]
  );

  const outputItemOptions = useMemo(
    () =>
      activeItems.map((i) => ({
        value: i.id,
        label: `${i.code} — ${i.name}`,
        sublabel: `UOM: ${i.uom}`,
      })),
    [activeItems]
  );

  const getAvailable = (itemId: string) => {
    if (!locationId || !itemId) return 0;

    return (
      stock.find((b) => b.itemId === itemId && b.locationId === locationId)
        ?.qty ?? 0
    );
  };

  const evaluatedRows = useMemo(
    () =>
      inputs.map((row) => {
        const item = activeItems.find((i) => i.id === row.itemId);

        const totalQty = Number(
          (Number(row.qtyPerUnit || 0) * Number(outputQty || 0)).toFixed(3)
        );

        const available = getAvailable(row.itemId);

        const insufficient =
          Boolean(row.itemId) && Boolean(locationId) && totalQty > available;

        return {
          ...row,
          item,
          totalQty,
          available,
          insufficient,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [inputs, activeItems, outputQty, locationId, stock]
  );

  const hasInsufficientStock = evaluatedRows.some((r) => r.insufficient);

  const updateRow = (idx: number, patch: { itemId?: string; qtyPerUnit?: number }) => {
    setDraft({
      inputs: inputs.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  };

  const addRow = () => {
    setDraft({ inputs: [...inputs, { itemId: "", qtyPerUnit: 1 }] });
  };

  const removeRow = (idx: number) => {
    if (inputs.length <= 1) return;
    setDraft({ inputs: inputs.filter((_, i) => i !== idx) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!jcNo.trim() || !locationId || !outputItemId || outputQty <= 0) {
      toast.error("Fill in JC No, Warehouse, Making Item, and Output Qty.");

      return;
    }

    const validInputs = evaluatedRows.filter(
      (r) => r.itemId && r.qtyPerUnit > 0
    );

    if (validInputs.length === 0) {
      toast.error("Add at least one loose input material.");

      return;
    }

    if (hasInsufficientStock) {
      toast.error("Not enough loose stock. Convert first.");

      return;
    }

    const created = await createProduction.mutateAsync({
      date,
      jcNo: jcNo.trim(),
      locationId,
      outputItemId,
      outputQty: Number(outputQty),
      note: note.trim() || undefined,
      inputs: validInputs.map((r) => ({
        itemId: r.itemId,
        qtyPerUnit: Number(r.qtyPerUnit),
        totalQty: r.totalQty,
      })),
    });

    resetDraft();
    router.push(`/production/${created.id}`);
  };

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-5xl mx-auto">
      <PageHeader
        title="New Production (BOM)"
        description="Consume loose raw chemicals to produce finished goods. Draft is preserved automatically."
        backHref="/production"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetDraft}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Clear Draft
          </Button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="border-[#E3E8F0] dark:border-slate-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
              Job Card Header
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Date *</label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDraft({ date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">JC No *</label>
              <Input
                value={jcNo}
                onChange={(e) => setDraft({ jcNo: e.target.value })}
                placeholder="e.g. JC-2026-002"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Warehouse *</label>
              <SearchableCombobox
                options={locations
                  .filter((l) => l.status === "active")
                  .map((l) => ({
                    value: l.id,
                    label: `${l.code} — ${l.name}`,
                    sublabel: l.address,
                  }))}
                value={locationId}
                onChange={(val) => setDraft({ locationId: val })}
                placeholder="Select warehouse..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Making Item (Output) *</label>
              <SearchableCombobox
                options={outputItemOptions}
                value={outputItemId}
                onChange={(val) => setDraft({ outputItemId: val })}
                placeholder="Select finished item..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Output Qty *</label>
              <Input
                type="number"
                min={0.01}
                step="any"
                value={outputQty === 0 ? "" : outputQty}
                onChange={(e) =>
                  setDraft({
                    outputQty:
                      e.target.value === "" ? 0 : Number(e.target.value),
                  })
                }
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium">Note</label>
              <Textarea
                rows={2}
                value={note}
                onChange={(e) => setDraft({ note: e.target.value })}
                placeholder="Optional batch remarks..."
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E3E8F0] dark:border-slate-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
              BOM Inputs (Loose Items Only)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasInsufficientStock && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30 p-3.5 text-sm text-[#C62828] dark:text-red-300">
                <div className="flex items-center gap-2 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Not enough loose stock. Convert first.</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  asChild
                  className="border-[#C62828] text-[#C62828] hover:bg-red-100"
                >
                  <Link href="/convert/new">
                    <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                    Go to Convert (Draft Kept)
                  </Link>
                </Button>
              </div>
            )}

            <div className="overflow-x-auto rounded-lg border border-[#E3E8F0] dark:border-slate-800">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-[#EBF3FC] dark:bg-slate-800 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 text-left w-10">#</th>
                    <th className="px-3 py-2.5 text-left min-w-[240px]">
                      Loose Input Item
                    </th>
                    <th className="px-3 py-2.5 text-right w-36">
                      Qty for 1 Unit
                    </th>
                    <th className="px-3 py-2.5 text-right w-40">
                      Total = Qty × Output
                    </th>
                    <th className="px-3 py-2.5 text-right w-36">Available</th>
                    <th className="px-3 py-2.5 text-center w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {evaluatedRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={cn(
                        row.insufficient &&
                          "bg-red-50/80 dark:bg-red-950/40 text-[#C62828]"
                      )}
                    >
                      <td className="px-3 py-2.5 text-xs text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2.5">
                        <SearchableCombobox
                          options={looseItemOptions}
                          value={row.itemId}
                          onChange={(val) => updateRow(idx, { itemId: val })}
                          placeholder="Select loose item..."
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Input
                          type="number"
                          min={0.001}
                          step="0.001"
                          value={row.qtyPerUnit === 0 ? "" : row.qtyPerUnit}
                          onChange={(e) =>
                            updateRow(idx, {
                              qtyPerUnit:
                                e.target.value === ""
                                  ? 0
                                  : Number(e.target.value),
                            })
                          }
                          className="h-9 text-right tabular-nums"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                        {row.totalQty.toLocaleString()} {row.item?.uom || ""}
                      </td>
                      <td
                        className={cn(
                          "px-3 py-2.5 text-right font-semibold tabular-nums",
                          row.insufficient
                            ? "text-[#C62828]"
                            : "text-slate-700 dark:text-slate-200"
                        )}
                      >
                        {row.itemId && locationId
                          ? `${row.available.toLocaleString()} ${row.item?.uom || ""}`
                          : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={inputs.length <= 1}
                          onClick={() => removeRow(idx)}
                          className="h-8 w-8 text-slate-400 hover:text-[#C62828]"
                          aria-label="Remove input row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addRow}
              className="border-dashed border-[var(--brand-primary)] text-[var(--brand-primary)] hover:bg-[#EBF3FC]"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Input Material
            </Button>
          </CardContent>
        </Card>

        <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <Button type="button" variant="outline" asChild>
            <Link href="/production">Cancel</Link>
          </Button>
          <Button
            type="submit"
            disabled={createProduction.isPending || hasInsufficientStock}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            {createProduction.isPending ? "Saving..." : "Save Job Card"}
          </Button>
        </div>
      </form>
    </div>
  );
}
