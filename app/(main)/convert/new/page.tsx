"use client";

import React, { useEffect, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AlertCircle, ArrowRight, CheckCircle2, Loader2, RefreshCw } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { ItemSelect } from "@/components/items/ItemSelect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateConversion,
  useLocations,
  usePreviewConversion,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { cn } from "@/lib/utils";
import type {
  ConversionDirection,
  ConversionPreviewResponse,
  Item,
} from "@/types/inventory";

export default function NewConversionPage() {
  usePageTitle("New Conversion");

  const router = useRouter();

  const { data: locations = [], isLoading: isLoadingLocations } = useLocations({
    isActive: true,
  });

  const previewMutation = usePreviewConversion();

  const createConversion = useCreateConversion();

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [locationId, setLocationId] = useState("");
  const [direction, setDirection] = useState<ConversionDirection>("pack_to_loose");
  const [fromItemId, setFromItemId] = useState("");
  const [fromItem, setFromItem] = useState<Item | undefined>(undefined);
  const [toItemId, setToItemId] = useState("");
  const [toItem, setToItem] = useState<Item | undefined>(undefined);
  const [fromQty, setFromQty] = useState("1");
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<ConversionPreviewResponse | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const handleDirectionChange = (nextDir: ConversionDirection) => {
    setDirection(nextDir);
    setFromItemId("");
    setFromItem(undefined);
    setToItemId("");
    setToItem(undefined);
    setPreview(null);
    setPreviewError(null);
  };

  const parsedQty = Number(fromQty.trim());
  const isQtyPositive = fromQty.trim() !== "" && Number.isFinite(parsedQty) && parsedQty > 0;

  useEffect(() => {
    if (!locationId || !date || !fromItemId || !toItemId || !isQtyPositive) {
      setPreview(null);
      setPreviewError(null);
      setIsPreviewLoading(false);

      return;
    }

    let cancelled = false;

    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = setTimeout(() => {
      previewMutation
        .mutateAsync({
          locationId,
          date,
          direction,
          fromItemId,
          toItemId,
          qty: parsedQty,
          fromQty: fromQty.trim(),
          note: note.trim() || undefined,
        })
        .then((res) => {
          if (cancelled) return;

          setPreview(res);
          setPreviewError(res.valid ? null : res.error || "Conversion is not valid.");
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
  }, [locationId, date, direction, fromItemId, toItemId, fromQty, note, isQtyPositive]);

  const canSubmit =
    Boolean(preview?.valid) &&
    preview?.stock?.sufficient !== false &&
    !isPreviewLoading &&
    !previewError &&
    !createConversion.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const created = await createConversion.mutateAsync({
      date,
      locationId,
      direction,
      fromItemId,
      toItemId,
      qty: parsedQty,
      fromQty: fromQty.trim(),
      note: note.trim() || undefined,
    });

    router.push(`/convert/${created.id}`);
  };

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title="New Stock Conversion"
        description="Convert between packed drums and loose bulk stock for the same chemical."
        backHref="/convert"
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="border-[#E3E8F0] dark:border-slate-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
              Conversion Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Direction Toggle */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Conversion Direction</label>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F6F8FB] dark:bg-slate-800 p-1 border border-[#E3E8F0] dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => handleDirectionChange("pack_to_loose")}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-all",
                    direction === "pack_to_loose"
                      ? "bg-[#1565C0] text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-[#1A2233]"
                  )}
                >
                  Pack <ArrowRight className="h-4 w-4" /> Loose
                </button>
                <button
                  type="button"
                  onClick={() => handleDirectionChange("loose_to_pack")}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-all",
                    direction === "loose_to_pack"
                      ? "bg-[#1565C0] text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-[#1A2233]"
                  )}
                >
                  Loose <ArrowRight className="h-4 w-4" /> Pack
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Date *</label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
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
                  onChange={setLocationId}
                  placeholder="Select warehouse..."
                  isLoading={isLoadingLocations}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  From Item ({direction === "pack_to_loose" ? "Packed" : "Loose"}) *
                </label>
                <ItemSelect
                  value={fromItemId}
                  isLoose={direction === "loose_to_pack"}
                  onChange={(val, item) => {
                    setFromItemId(val);
                    setFromItem(item);

                    if (
                      item &&
                      toItem &&
                      item.chemicalId &&
                      toItem.chemicalId &&
                      item.chemicalId !== toItem.chemicalId
                    ) {
                      setToItemId("");
                      setToItem(undefined);
                    }
                  }}
                  placeholder="Select source item..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  To Item ({direction === "pack_to_loose" ? "Loose" : "Packed"}) *
                </label>
                <ItemSelect
                  value={toItemId}
                  isLoose={direction === "pack_to_loose"}
                  chemicalId={fromItem?.chemicalId || undefined}
                  onChange={(val, item) => {
                    setToItemId(val);
                    setToItem(item);
                  }}
                  placeholder={
                    fromItem?.chemicalName
                      ? `Select ${fromItem.chemicalName} target...`
                      : "Select target item..."
                  }
                  emptyText="No matching items for the selected chemical"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  From Quantity ({fromItem?.uom || "units"}) *
                </label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={fromQty}
                  onChange={(e) => setFromQty(e.target.value)}
                  placeholder={direction === "pack_to_loose" ? "e.g. 2" : "e.g. 400"}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium">Note</label>
                <Textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional conversion note..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Preview Panel */}
        {isPreviewLoading && (
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardContent className="flex items-center gap-2 py-4 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-primary)]" />
              Calculating preview...
            </CardContent>
          </Card>
        )}

        {!isPreviewLoading && previewError && !preview && (
          <Card className="border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-[#C62828]">
                <AlertCircle className="h-4 w-4" />
                Conversion Blocked
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium text-[#C62828] whitespace-pre-wrap">
                {previewError}
              </p>
            </CardContent>
          </Card>
        )}

        {!isPreviewLoading && preview && (
          <Card
            className={cn(
              "border",
              preview.valid && preview.stock?.sufficient !== false
                ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20"
                : "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20"
            )}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                {preview.valid && preview.stock?.sufficient !== false ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#2E7D32]" />
                    <span className="text-[#2E7D32]">Conversion Preview</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-[#C62828]" />
                    <span className="text-[#C62828]">Conversion Blocked</span>
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-white dark:bg-slate-900 px-3.5 py-2.5 font-semibold text-[#0D3C75] dark:text-slate-100 border border-[#E3E8F0] dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-[var(--brand-primary)] shrink-0" />
                  <span>
                    {preview.summaryText ||
                      `${preview.fromQty} ${preview.fromItem?.uom || fromItem?.uom || ""} → ${preview.toQty} ${preview.toItem?.uom || toItem?.uom || ""}`}
                  </span>
                </div>
                {preview.factorUsed && (
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    Factor: {preview.factorUsed}
                  </span>
                )}
              </div>

              {(preview.error || previewError) && (
                <p className="font-medium text-[#C62828] whitespace-pre-wrap">
                  {preview.error || previewError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-md bg-white dark:bg-slate-900 p-3 border border-[#E3E8F0] dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500">
                    Output Quantity (toQty)
                  </p>
                  <p className="mt-1 font-bold text-[#2E7D32] tabular-nums">
                    {preview.toQty} {preview.toItem?.uom || toItem?.uom || ""}
                  </p>
                </div>

                <div className="rounded-md bg-white dark:bg-slate-900 p-3 border border-[#E3E8F0] dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500">
                    Factor Used
                  </p>
                  <p className="mt-1 font-bold text-[#1A2233] dark:text-slate-100 tabular-nums">
                    {preview.factorUsed ?? "—"}
                  </p>
                </div>

                <div className="rounded-md bg-white dark:bg-slate-900 p-3 border border-[#E3E8F0] dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500">
                    Source Stock Check
                  </p>
                  {preview.stock ? (
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="text-slate-600 dark:text-slate-300">
                        Avail: {preview.stock.available} / Req: {preview.stock.required}
                      </span>
                      <span
                        className={cn(
                          "font-bold",
                          preview.stock.sufficient
                            ? "text-[#2E7D32]"
                            : "text-[#C62828]"
                        )}
                      >
                        {preview.stock.sufficient ? "Sufficient" : "Insufficient"}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      Before: {preview.fromStockBefore} → After: {preview.fromStockAfter}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <Button type="button" variant="outline" asChild>
            <Link href="/convert">Cancel</Link>
          </Button>
          <Button
            type="submit"
            disabled={!canSubmit}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            {createConversion.isPending ? "Converting..." : "Create Conversion"}
          </Button>
        </div>
      </form>
    </div>
  );
}
