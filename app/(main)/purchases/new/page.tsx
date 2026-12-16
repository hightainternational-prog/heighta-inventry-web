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
  useCreatePurchase,
  useItems,
  useLocations,
  useSuppliers,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { validateTransactionLines } from "@/types/dto/item.dto";
import type { TransactionLineItem } from "@/types/inventory";

const purchaseSchema = z.object({
  supplierId: z.string().min(1, "Supplier is required"),
  invoiceNo: z.string().min(1, "Invoice number is required"),
  date: z.string().min(1, "Date is required"),
  locationId: z.string().min(1, "Warehouse is required"),
  note: z.string().optional(),
});

type PurchaseFormValues = z.infer<typeof purchaseSchema>;

export default function NewPurchasePage() {
  usePageTitle("New Purchase");

  const router = useRouter();
  const { data: suppliers = [] } = useSuppliers();
  const { data: locations = [] } = useLocations();
  const { data: items = [] } = useItems();
  const createPurchase = useCreatePurchase();

  const [rows, setRows] = useState<TransactionLineItem[]>([
    { itemId: "", qty: 1 },
  ]);

  const form = useForm<PurchaseFormValues>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      supplierId: "",
      invoiceNo: "",
      date: new Date().toISOString().slice(0, 10),
      locationId: locations.find((l) => l.status === "active")?.id || "",
      note: "",
    },
  });

  const locationId = form.watch("locationId");

  const onSubmit = async (values: PurchaseFormValues) => {
    const validRows = rows.filter((r) => r.itemId && Number(r.qty) > 0);

    if (validRows.length === 0) {
      toast.error("Add at least one valid line item with quantity > 0.");

      return;
    }

    const lineErr = validateTransactionLines(validRows, items);

    if (lineErr) {
      toast.error(lineErr);

      return;
    }

    const created = await createPurchase.mutateAsync({
      supplierId: values.supplierId,
      invoiceNo: values.invoiceNo,
      date: values.date,
      locationId: values.locationId,
      note: values.note,
      items: validRows,
    });

    router.push(`/purchases/${created.id}`);
  };

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-5xl mx-auto">
      <PageHeader
        title="New Purchase"
        description="Record incoming chemical stock from a supplier."
        backHref="/purchases"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Purchase Header
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="supplierId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>Supplier *</FormLabel>
                    <FormControl>
                      <SearchableCombobox
                        options={suppliers
                          .filter((s) => s.status === "active")
                          .map((s) => ({
                            value: s.id,
                            label: `${s.code} — ${s.name}`,
                            sublabel: s.contactNo,
                          }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select supplier..."
                        error={Boolean(fieldState.error)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="invoiceNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Invoice No *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. PUR-2026-002" {...field} />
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
                name="locationId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>Warehouse *</FormLabel>
                    <FormControl>
                      <SearchableCombobox
                        options={locations
                          .filter((l) => l.status === "active")
                          .map((l) => ({
                            value: l.id,
                            label: `${l.code} — ${l.name}`,
                            sublabel: l.address,
                          }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select warehouse..."
                        error={Boolean(fieldState.error)}
                      />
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
                      <Textarea rows={2} placeholder="Optional remarks..." {...field} />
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
                Line Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <LineItemsEditor
                rows={rows}
                onChange={setRows}
                items={items}
                locationId={locationId}
              />
            </CardContent>
          </Card>

          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <Button type="button" variant="outline" asChild>
              <Link href="/purchases">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={createPurchase.isPending}
              className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
            >
              {createPurchase.isPending ? "Saving..." : "Save Purchase"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
