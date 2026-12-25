"use client";

import React, { useEffect, useState } from "react";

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
  useCreateSale,
  useCustomers,
  useLocations,
  useStock,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { validateTransactionLines } from "@/types/dto/item.dto";
import type { Item, TransactionLineItem } from "@/types/inventory";

const saleSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  invoiceNo: z.string().trim().min(1, "Invoice number is required"),
  date: z.string().min(1, "Date is required"),
  locationId: z.string().min(1, "Warehouse is required"),
  note: z.string().optional(),
});

type SaleFormValues = z.infer<typeof saleSchema>;

export default function NewSalePage() {
  usePageTitle("New Sale");

  const router = useRouter();

  const { data: customers = [], isLoading: isLoadingCustomers } = useCustomers({
    isActive: true,
  });

  const { data: locations = [], isLoading: isLoadingLocations } = useLocations({
    isActive: true,
  });

  const { data: stock = [] } = useStock();

  const createSale = useCreateSale();

  const [rows, setRows] = useState<TransactionLineItem[]>([
    { itemId: "", qty: 1 },
  ]);

  const [resolvedItemsById, setResolvedItemsById] = useState<
    Record<string, Item>
  >({});

  const form = useForm<SaleFormValues>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      customerId: "",
      invoiceNo: "",
      date: new Date().toISOString().slice(0, 10),
      locationId: "",
      note: "",
    },
  });

  const locationId = form.watch("locationId");

  useEffect(() => {
    if (!locationId && locations.length > 0) {
      form.setValue("locationId", locations[0].id);
    }
  }, [locationId, locations, form]);

  const hasOverStock = rows.some((r) => {
    if (!r.itemId || !locationId) return false;

    const avail =
      stock.find((s) => s.itemId === r.itemId && s.locationId === locationId)
        ?.qty ?? 0;

    return Number(r.qty) > avail;
  });

  const onSubmit = async (values: SaleFormValues) => {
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

    if (!isApiConnected && hasOverStock) {
      toast.error("One or more items exceed available stock in this warehouse.");

      return;
    }

    const created = await createSale.mutateAsync({
      customerId: values.customerId,
      invoiceNo: values.invoiceNo,
      date: values.date,
      locationId: values.locationId,
      note: values.note,
      items: validRows,
    });

    router.push(`/sales/${created.id}`);
  };

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-5xl mx-auto">
      <PageHeader
        title="New Sale"
        description="Dispatch items to a customer and deduct from warehouse stock."
        backHref="/sales"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Sale Header
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="customerId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>Customer *</FormLabel>
                    <FormControl>
                      <SearchableCombobox
                        options={customers.map((c) => ({
                          value: c.id,
                          label: `${c.code} — ${c.name}`,
                          sublabel: c.contactNo,
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select customer..."
                        isLoading={isLoadingCustomers}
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
                      <Input placeholder="e.g. INV-0001" {...field} />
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
                        options={locations.map((l) => ({
                          value: l.id,
                          label: `${l.code} — ${l.name}`,
                          sublabel: l.address,
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select warehouse..."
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
                locationId={locationId}
                checkStockWarning={true}
                onResolvedItemsChange={setResolvedItemsById}
              />
            </CardContent>
          </Card>

          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <Button type="button" variant="outline" asChild>
              <Link href="/sales">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={createSale.isPending}
              className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
            >
              {createSale.isPending ? "Saving..." : "Save Sale"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
