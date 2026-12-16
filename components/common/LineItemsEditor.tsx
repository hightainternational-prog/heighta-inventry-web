"use client";

import React from "react";

import { AlertTriangle, Plus, Trash2 } from "lucide-react";

import { SearchableCombobox, type ComboboxOption } from "@/components/common/SearchableCombobox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useInventoryStore } from "@/store/inventoryStore";
import { validateItemQuantity } from "@/types/dto/item.dto";
import type { Item, TransactionLineItem } from "@/types/inventory";

interface LineItemsEditorProps {
  rows: TransactionLineItem[];
  onChange: (rows: TransactionLineItem[]) => void;
  items: Item[];
  locationId?: string;
  checkStockWarning?: boolean;
  blockInsufficient?: boolean;
}

export function LineItemsEditor({
  rows,
  onChange,
  items,
  locationId,
  checkStockWarning = false,
  blockInsufficient = false,
}: LineItemsEditorProps) {
  const stock = useInventoryStore((s) => s.stock);

  const activeItems = items.filter((i) => i.status === "active");

  const itemOptions: ComboboxOption[] = activeItems.map((item) => ({
    value: item.id,
    label: `${item.code} — ${item.name}`,
    sublabel: item.isLoose
      ? `UOM: ${item.uom} • Loose (up to 3 decimals)`
      : `UOM: ${item.uom} • Pack: ${item.packSize ?? "—"} ${item.packUnit ?? ""}`,
    keywords: `${item.code} ${item.name} ${item.uom}`,
  }));

  const getAvailable = (itemId: string): number => {
    if (!locationId || !itemId) return 0;

    return (
      stock.find((b) => b.itemId === itemId && b.locationId === locationId)
        ?.qty ?? 0
    );
  };

  const updateRow = (index: number, patch: Partial<TransactionLineItem>) => {
    onChange(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    onChange([...rows, { itemId: "", qty: 1 }]);
  };

  const removeRow = (index: number) => {
    if (rows.length <= 1) return;
    onChange(rows.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-[#E3E8F0] dark:border-slate-800">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[#EBF3FC] dark:bg-slate-800 text-xs font-semibold uppercase text-[#0D3C75] dark:text-slate-200">
            <tr>
              <th className="px-3 py-2.5 text-left w-10">#</th>
              <th className="px-3 py-2.5 text-left min-w-[260px]">Item</th>
              <th className="px-3 py-2.5 text-left w-24">UOM</th>
              <th className="px-3 py-2.5 text-right w-32">Available</th>
              <th className="px-3 py-2.5 text-right w-40">Quantity</th>
              <th className="px-3 py-2.5 text-center w-14"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800 bg-white dark:bg-slate-900">
            {rows.map((row, index) => {
              const selectedItem = items.find((i) => i.id === row.itemId);
              const available = getAvailable(row.itemId);

              const qtyCheck = selectedItem
                ? validateItemQuantity(Number(row.qty), selectedItem.isLoose)
                : { valid: true };

              const isOverStock =
                (checkStockWarning || blockInsufficient) &&
                Boolean(row.itemId) &&
                Boolean(locationId) &&
                Number(row.qty) > available;

              const hasRowError = !qtyCheck.valid || isOverStock;

              return (
                <tr
                  key={index}
                  className={cn(
                    hasRowError && "bg-red-50/70 dark:bg-red-950/30"
                  )}
                >
                  <td className="px-3 py-2.5 text-xs text-slate-500 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="px-3 py-2.5">
                    <SearchableCombobox
                      options={itemOptions}
                      value={row.itemId}
                      onChange={(val) => updateRow(index, { itemId: val })}
                      placeholder="Select item..."
                      searchPlaceholder="Search by code or name..."
                    />
                  </td>
                  <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                    {selectedItem ? selectedItem.uom : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                    {row.itemId && locationId ? (
                      <span
                        className={
                          available <= 0
                            ? "text-[#C62828]"
                            : "text-slate-700 dark:text-slate-200"
                        }
                      >
                        {available.toLocaleString()} {selectedItem?.uom}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="space-y-1">
                      <Input
                        type="number"
                        min={selectedItem?.isLoose ? 0.001 : 1}
                        step={selectedItem?.isLoose ? "0.001" : "1"}
                        value={row.qty === 0 ? "" : row.qty}
                        onChange={(e) =>
                          updateRow(index, {
                            qty:
                              e.target.value === ""
                                ? 0
                                : Number(e.target.value),
                          })
                        }
                        className={cn(
                          "h-9 text-right tabular-nums",
                          hasRowError &&
                            "border-[#C62828] focus-visible:ring-[#C62828]"
                        )}
                      />
                      {!qtyCheck.valid && (
                        <p className="text-right text-[11px] font-medium text-[#C62828]">
                          {qtyCheck.error}
                        </p>
                      )}
                      {qtyCheck.valid && isOverStock && (
                        <p className="flex items-center justify-end gap-1 text-[11px] font-medium text-[#C62828]">
                          <AlertTriangle className="h-3 w-3" />
                          Exceeds available ({available})
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={rows.length <= 1}
                      onClick={() => removeRow(index)}
                      className="h-8 w-8 text-slate-400 hover:text-[#C62828]"
                      aria-label="Remove row"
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
        Add Line Item
      </Button>
    </div>
  );
}
