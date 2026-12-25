"use client";

import React, { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { LineItemsEditor } from "@/components/common/LineItemsEditor";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isApiConnected,
  useCreateTransfer,
  useLocations,
  useStock,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { validateTransactionLines } from "@/types/dto/item.dto";
import type { Item, TransactionLineItem } from "@/types/inventory";

const transferSchema = z
  .object({
    fromLocationId: z.string().min(1, "From warehouse is required"),
    toLocationId: z.string().min(1, "To warehouse is required"),
    date: z.string().min(1, "Date is required"),
    note: z.string().optional(),
  })
  .refine((d) => d.fromLocationId !== d.toLocationId, {
    message: "From warehouse and To warehouse cannot be the same",
    path: ["toLocationId"],
  });

type TransferFormValues = z.infer<typeof transferSchema>;

export default function NewTransferPage() {
  usePageTitle("New Transfer");

  const router = useRouter();

  const { data: locations = [], isLoading: isLoadingLocations } = useLocations({
    isActive: true,
  });

  const { data: stock = [] } = useStock();

  const createTransfer = useCreateTransfer();

  const [rows, setRows] = useState<TransactionLineItem[]>([
    { itemId: "", qty: 1 },
  ]);

  const [resolvedItemsById, setResolvedItemsById] = useState<
    Record<string, Item>
  >({});

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromLocationId: "",
      toLocationId: "",
      date: new Date().toISOString().slice(0, 10),
      note: "",
    },
  });

  const fromLocationId = form.watch("fromLocationId");

  const hasInsufficient = rows.some((r) => {
    if (!r.itemId || !fromLocationId) return false;

    const avail =
      stock.find((s) => s.itemId === r.itemId && s.locationId === fromLocationId)
        ?.qty ?? 0;

    return Number(r.qty) > avail;
  });

  const onSubmit = async (values: TransferFormValues) => {
    const validRows = rows.filter((r) => r.itemId && Number(r.qty) > 0);

    if (validRows.length === 0) {
      toast.error("Add at least one valid line item with quantity > 0.");

      return;
    }

    const resolvedItems = Object.values(resolvedItemsById);
    const lineErr = validateTransactionLines(validRows, resolvedItems);

    if (lineErr) {
      toast.error(lineErr);

      return;
    }

    if (!isApiConnected && hasInsufficient) {
      toast.error("Insufficient stock in the source warehouse.");

      return;
    }

    const created = await createTransfer.mutateAsync({
      fromLocationId: values.fromLocationId,
      toLocationId: values.toLocationId,
      date: values.date,
      note: values.note,
      items: validRows,
    });

    router.push(`/transfers/${created.id}`);
  };

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-5xl mx-auto">
      <PageHeader
        title="New Internal Transfer"
        description="Transfer inventory from one warehouse to another."
        backHref="/transfers"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Transfer Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="fromLocationId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>From Warehouse *</FormLabel>
                    <FormControl>
                      <SearchableCombobox
                        options={locations.map((l) => ({
                          value: l.id,
                          label: `${l.code} — ${l.name}`,
                          sublabel: l.address,
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select source warehouse..."
                        isLoading={isLoadingLocations}
                        error={Boolean(fieldState.error)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="toLocationId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>To Warehouse *</FormLabel>
                    <FormControl>
                      <SearchableCombobox
                        options={locations.map((l) => ({
                          value: l.id,
                          label: `${l.code} — ${l.name}`,
                          sublabel: l.address,
                          disabled: l.id === fromLocationId,
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select destination warehouse..."
                        isLoading={isLoadingLocations}
                        error={Boolean(fieldState.error)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Note</FormLabel>
                    <FormControl>
                      <Textarea rows={2} placeholder="Optional transfer remarks..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Items to Transfer (Available Qty in From Warehouse)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <LineItemsEditor
                rows={rows}
                onChange={setRows}
                locationId={fromLocationId}
                checkStockWarning={true}
                onResolvedItemsChange={setResolvedItemsById}
              />
            </CardContent>
          </Card>

          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <Button type="button" variant="outline" asChild>
              <Link href="/transfers">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={createTransfer.isPending || (!isApiConnected && hasInsufficient)}
              className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
            >
              {createTransfer.isPending ? "Saving..." : "Save Transfer"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
