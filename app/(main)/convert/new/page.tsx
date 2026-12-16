"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AlertCircle, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useChemicals,
  useCreateConversion,
  useItems,
  useLocations,
  usePreviewConversion,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useInventoryStore } from "@/store/inventoryStore";
import type { ConversionDirection, ConversionPreviewResponse } from "@/types/inventory";
import { cn } from "@/lib/utils";

export default function NewConversionPage() {
  usePageTitle("New Conversion");

  const router = useRouter();
  const { data: locations = [] } = useLocations();
  const { data: items = [] } = useItems();
  const { data: chemicals = [] } = useChemicals();
  const stock = useInventoryStore((s) => s.stock);

  const previewMutation = usePreviewConversion();
  const createConversion = useCreateConversion();

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [locationId, setLocationId] = useState(
    () => locations.find((l) => l.status === "active")?.id || ""
  );

  const [direction, setDirection] = useState<ConversionDirection>("pack_to_loose");
  const [fromItemId, setFromItemId] = useState("");
  const [toItemId, setToItemId] = useState("");
  const [qty, setQty] = useState<number>(1);
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<ConversionPreviewResponse | null>(null);

  const chemMap = useMemo(
    () => new Map(chemicals.map((c) => [c.id, c.name])),
    [chemicals]
  );

  const activeItems = useMemo(
    () => items.filter((i) => i.status === "active"),
    [items]
  );

  const fromOptions = useMemo(() => {
    const wantsLooseFrom = direction === "loose_to_pack";

    return activeItems
      .filter((i) => i.isLoose === wantsLooseFrom)
      .map((i) => {
        const avail = locationId
          ? stock.find((s) => s.itemId === i.id && s.locationId === locationId)
              ?.qty ?? 0
          : 0;

        return {
          value: i.id,
          label: `${i.code} — ${i.name}`,
          sublabel: `${chemMap.get(i.chemicalId) || ""} • Avail: ${avail} ${i.uom}`,
        };
      });
  }, [activeItems, direction, locationId, stock, chemMap]);

  const selectedFromItem = useMemo(
    () => activeItems.find((i) => i.id === fromItemId),
    [activeItems, fromItemId]
  );

  const toOptions = useMemo(() => {
    const wantsLooseTo = direction === "pack_to_loose";

    return activeItems
      .filter((i) => {
        if (i.isLoose !== wantsLooseTo) return false;

        if (selectedFromItem && i.chemicalId !== selectedFromItem.chemicalId) {
          return false;
        }

        return true;
      })
      .map((i) => ({
        value: i.id,
        label: `${i.code} — ${i.name}`,
        sublabel: `${chemMap.get(i.chemicalId) || ""}${
          !i.isLoose && i.looseEquivalent
            ? ` • 1 ${i.uom} = ${i.looseEquivalent} L/kg`
            : ""
        }`,
      }));
  }, [activeItems, direction, selectedFromItem, chemMap]);

  const selectedToItem = useMemo(
    () => activeItems.find((i) => i.id === toItemId),
    [activeItems, toItemId]
  );

  const handleDirectionChange = (nextDir: ConversionDirection) => {
    setDirection(nextDir);
    setFromItemId("");
    setToItemId("");
    setPreview(null);
  };

  useEffect(() => {
    if (!locationId || !fromItemId || !toItemId || !qty || qty <= 0) {
      setPreview(null);

      return;
    }

    let cancelled = false;

    previewMutation
      .mutateAsync({ locationId, direction, fromItemId, toItemId, qty })
      .then((res) => {
        if (!cancelled) setPreview(res);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setPreview({
            valid: false,
            error:
              err?.response?.data?.message ||
              err?.message ||
              "Preview failed.",
            summaryText: "",
            fromQty: qty,
            toQty: 0,
            fromStockBefore: 0,
            fromStockAfter: 0,
            toStockBefore: 0,
            toStockAfter: 0,
          });
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationId, direction, fromItemId, toItemId, qty]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview?.valid) return;

    const created = await createConversion.mutateAsync({
      date,
      locationId,
      direction,
      fromItemId,
      toItemId,
      qty,
      note,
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
                  options={locations
                    .filter((l) => l.status === "active")
                    .map((l) => ({
                      value: l.id,
                      label: `${l.code} — ${l.name}`,
                      sublabel: l.address,
                    }))}
                  value={locationId}
                  onChange={setLocationId}
                  placeholder="Select warehouse..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  From Item ({direction === "pack_to_loose" ? "Packed" : "Loose"}) *
                </label>
                <SearchableCombobox
                  options={fromOptions}
                  value={fromItemId}
                  onChange={(val) => {
                    setFromItemId(val);
                    const nextFrom = activeItems.find((i) => i.id === val);
                    const currTo = activeItems.find((i) => i.id === toItemId);

                    if (
                      nextFrom &&
                      currTo &&
                      currTo.chemicalId !== nextFrom.chemicalId
                    ) {
                      setToItemId("");
                    }
                  }}
                  placeholder="Select source item..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  To Item ({direction === "pack_to_loose" ? "Loose" : "Packed"}) *
                </label>
                <SearchableCombobox
                  options={toOptions}
                  value={toItemId}
                  onChange={setToItemId}
                  placeholder={
                    selectedFromItem
                      ? `Select ${chemMap.get(selectedFromItem.chemicalId) || ""} target...`
                      : "Select target item..."
                  }
                  emptyText="No matching items for the selected chemical"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Quantity to Convert ({selectedFromItem?.uom || "units"}) *
                </label>
                <Input
                  type="number"
                  min={selectedFromItem?.isLoose ? 0.001 : 1}
                  step={selectedFromItem?.isLoose ? "0.001" : "1"}
                  value={qty === 0 ? "" : qty}
                  onChange={(e) =>
                    setQty(e.target.value === "" ? 0 : Number(e.target.value))
                  }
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
        {preview && (
          <Card
            className={cn(
              "border",
              preview.valid
                ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20"
                : "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20"
            )}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                {preview.valid ? (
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
              {preview.summaryText && (
                <div className="flex items-center gap-2 rounded-md bg-white dark:bg-slate-900 px-3.5 py-2.5 font-semibold text-[#0D3C75] dark:text-slate-100 border border-[#E3E8F0] dark:border-slate-800">
                  <RefreshCw className="h-4 w-4 text-[var(--brand-primary)] shrink-0" />
                  <span>{preview.summaryText}</span>
                </div>
              )}

              {preview.error && (
                <p className="font-medium text-[#C62828]">{preview.error}</p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-md bg-white dark:bg-slate-900 p-3 border border-[#E3E8F0] dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500">
                    {selectedFromItem?.name || "Source Item"}
                  </p>
                  <div className="mt-1 flex items-center justify-between tabular-nums">
                    <span className="text-xs text-slate-500">
                      Before: {preview.fromStockBefore} {selectedFromItem?.uom}
                    </span>
                    <span
                      className={cn(
                        "font-bold",
                        preview.fromStockAfter < 0
                          ? "text-[#C62828]"
                          : "text-[#1A2233] dark:text-slate-100"
                      )}
                    >
                      After: {preview.fromStockAfter} {selectedFromItem?.uom}
                    </span>
                  </div>
                </div>

                <div className="rounded-md bg-white dark:bg-slate-900 p-3 border border-[#E3E8F0] dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500">
                    {selectedToItem?.name || "Target Item"}
                  </p>
                  <div className="mt-1 flex items-center justify-between tabular-nums">
                    <span className="text-xs text-slate-500">
                      Before: {preview.toStockBefore} {selectedToItem?.uom}
                    </span>
                    <span className="font-bold text-[#2E7D32]">
                      After: {preview.toStockAfter} {selectedToItem?.uom}
                    </span>
                  </div>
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
            disabled={!preview?.valid || createConversion.isPending}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            {createConversion.isPending ? "Converting..." : "Confirm Conversion"}
          </Button>
        </div>
      </form>
    </div>
  );
}
