"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { ItemSelect } from "@/components/items/ItemSelect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateProduction,
  useLocations,
  usePreviewProduction,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { cn } from "@/lib/utils";
import { useBomDraftStore } from "@/store/bomDraftStore";
import type { ProductionPreviewResponse } from "@/types/inventory";

export default function NewProductionPage() {
  usePageTitle("New Production (BOM)");

  const router = useRouter();

  const { data: locations = [], isLoading: isLoadingLocations } = useLocations({
    isActive: true,
  });

  const previewMutation = usePreviewProduction();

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

  const [preview, setPreview] = useState<ProductionPreviewResponse | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const validLines = useMemo(
    () =>
      inputs
        .filter((r) => r.itemId && Number(r.qtyPerUnit) > 0)
        .map((r) => ({
          itemId: r.itemId,
          qtyPerUnit: String(r.qtyPerUnit),
        })),
    [inputs]
  );

  const hasDuplicateInputs = useMemo(() => {
    const ids = validLines.map((l) => l.itemId);

    return new Set(ids).size !== ids.length;
  }, [validLines]);

  const outputInInputs = useMemo(
    () => Boolean(outputItemId) && validLines.some((l) => l.itemId === outputItemId),
    [outputItemId, validLines]
  );

  const formReadyForPreview =
    Boolean(jcNo.trim()) &&
    Boolean(locationId) &&
    Boolean(date) &&
    Boolean(outputItemId) &&
    Number(outputQty) > 0 &&
    validLines.length > 0 &&
    !hasDuplicateInputs &&
    !outputInInputs;

  useEffect(() => {
    if (!formReadyForPreview) {
      setPreview(null);
      setPreviewError(
        hasDuplicateInputs
          ? "Duplicate input items are not allowed."
          : outputInInputs
            ? "Output item cannot also be an input material."
            : null
      );
      setIsPreviewLoading(false);

      return;
    }

    let cancelled = false;

    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = setTimeout(() => {
      previewMutation
        .mutateAsync({
          jcNo: jcNo.trim(),
          locationId,
          date,
          outputItemId,
          outputQty: String(outputQty),
          note: note.trim() || undefined,
          lines: validLines,
        })
        .then((res) => {
          if (cancelled) return;

          setPreview(res);
          setPreviewError(null);
        })
        .catch((err: any) => {
          if (cancelled) return;

          setPreview(null);
          setPreviewError(
            err?.message ||
              err?.response?.data?.message ||
              "Preview failed."
          );
        })
        .finally(() => {
          if (!cancelled) setIsPreviewLoading(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jcNo, locationId, date, outputItemId, outputQty, note, validLines, formReadyForPreview]);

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

  const canCreate =
    Boolean(preview?.canProduce) &&
    !isPreviewLoading &&
    !previewError &&
    !createProduction.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) return;

    const created = await createProduction.mutateAsync({
      date,
      jcNo: jcNo.trim(),
      locationId,
      outputItemId,
      outputQty: String(outputQty),
      note: note.trim() || undefined,
      lines: validLines,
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
                placeholder="e.g. JC-0001"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Warehouse *</label>
              <SearchableCombobox
                options={locations.map((l) => ({
                  value: l.id,
                  label: `${l.code} — ${l.name}`,
                  sublabel: l.address,
                }))}
                value={locationId}
                onChange={(val) => setDraft({ locationId: val })}
                placeholder="Select warehouse..."
                isLoading={isLoadingLocations}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Making Item (Output) *</label>
              <ItemSelect
                value={outputItemId}
                onChange={(val) => setDraft({ outputItemId: val })}
                placeholder="Select finished item..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Output Qty *</label>
              <Input
                type="number"
                min={0.001}
                step="0.001"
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
            <div className="overflow-x-auto rounded-lg border border-[#E3E8F0] dark:border-slate-800">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-[#EBF3FC] dark:bg-slate-800 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 text-left w-10">#</th>
                    <th className="px-3 py-2.5 text-left min-w-[260px]">
                      Loose Input Item
                    </th>
                    <th className="px-3 py-2.5 text-right w-40">
                      Qty Per Unit
                    </th>
                    <th className="px-3 py-2.5 text-center w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {inputs.map((row, idx) => {
                    const otherSelectedIds = inputs
                      .filter((_, i) => i !== idx)
                      .map((r) => r.itemId)
                      .filter(Boolean);

                    const excludeIds = outputItemId
                      ? [outputItemId, ...otherSelectedIds]
                      : otherSelectedIds;

                    return (
                      <tr key={idx}>
                        <td className="px-3 py-2.5 text-xs text-slate-500 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2.5">
                          <ItemSelect
                            value={row.itemId}
                            isLoose={true}
                            excludeIds={excludeIds}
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
                    );
                  })}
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

        {/* Live Preview Panel */}
        {isPreviewLoading && (
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardContent className="flex items-center gap-2 py-4 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-primary)]" />
              Checking stock &amp; calculating BOM totals...
            </CardContent>
          </Card>
        )}

        {!isPreviewLoading && previewError && (
          <Card className="border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-[#C62828]">
                <AlertCircle className="h-4 w-4" />
                Cannot Produce
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm font-medium text-[#C62828] whitespace-pre-wrap">
                {previewError}
              </p>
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
            </CardContent>
          </Card>
        )}

        {!isPreviewLoading && preview && !previewError && (
          <Card
            className={cn(
              "border",
              preview.canProduce
                ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20"
                : "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20"
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                {preview.canProduce ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#2E7D32]" />
                    <span className="text-[#2E7D32]">
                      Preview: Ready to Produce {preview.output.qty} {preview.output.uom}{" "}
                      {preview.output.itemName}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-[#C62828]" />
                    <span className="text-[#C62828]">
                      Preview: Insufficient Stock (canProduce: false)
                    </span>
                  </>
                )}
              </CardTitle>
              {!preview.canProduce && (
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
              )}
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-[#EBF3FC] dark:bg-slate-800 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
                    <tr>
                      <th className="px-3 py-2 text-left">Item</th>
                      <th className="px-3 py-2 text-right">Qty / Unit</th>
                      <th className="px-3 py-2 text-right">Total Qty</th>
                      <th className="px-3 py-2 text-right">Available</th>
                      <th className="px-3 py-2 text-center">Sufficient</th>
                      <th className="px-3 py-2 text-right">Short By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                    {preview.lines.map((line) => (
                      <tr
                        key={line.itemId}
                        className={cn(
                          !line.sufficient &&
                            "bg-red-50/70 dark:bg-red-950/30 text-[#C62828]"
                        )}
                      >
                        <td className="px-3 py-2 font-medium">
                          {line.itemCode} — {line.itemName}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {line.qtyPerUnit} {line.uom}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums">
                          {line.totalQty} {line.uom}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {line.available} {line.uom}
                        </td>
                        <td className="px-3 py-2 text-center font-semibold">
                          {line.sufficient ? (
                            <span className="text-[#2E7D32]">Yes</span>
                          ) : (
                            <span className="text-[#C62828]">No</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums">
                          {line.sufficient ? "0" : `${line.shortBy} ${line.uom}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <Button type="button" variant="outline" asChild>
            <Link href="/production">Cancel</Link>
          </Button>
          <Button
            type="submit"
            disabled={!canCreate}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            {createProduction.isPending ? "Saving..." : "Create Job Card"}
          </Button>
        </div>
      </form>
    </div>
  );
}
