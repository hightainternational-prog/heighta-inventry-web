"use client";

import React, { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";

import { PageHeader } from "@/components/common/PageHeader";
import { SearchableCombobox } from "@/components/common/SearchableCombobox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  useBrands,
  useChemicals,
  useSaveBrand,
  useSaveItem,
} from "@/hooks/api/useInventory";
import {
  ALL_ITEM_UOMS,
  LOOSE_UOMS,
  PACKED_UOMS,
  itemDtoSchema,
  type ItemDtoOutput,
} from "@/types/dto/item.dto";
import type { Item } from "@/types/inventory";

interface ItemFormProps {
  initialItem?: Item;
}

export function ItemForm({ initialItem }: ItemFormProps) {
  const router = useRouter();
  const [chemSearch, setChemSearch] = useState("");
  const [debouncedChemSearch, setDebouncedChemSearch] = useState("");
  const [brandSearch, setBrandSearch] = useState("");
  const [debouncedBrandSearch, setDebouncedBrandSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedChemSearch(chemSearch.trim()), 250);

    return () => clearTimeout(t);
  }, [chemSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedBrandSearch(brandSearch.trim()), 250);

    return () => clearTimeout(t);
  }, [brandSearch]);

  const { data: chemicals = [], isFetching: isFetchingChemicals } =
    useChemicals(debouncedChemSearch);

  const { data: brands = [], isFetching: isFetchingBrands } =
    useBrands(debouncedBrandSearch);

  const saveItem = useSaveItem();

  const saveBrand = useSaveBrand();

  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");

  const initialIsLoose = initialItem?.isLoose ?? false;

  const form = useForm<ItemDtoOutput>({
    resolver: zodResolver(itemDtoSchema),
    defaultValues: {
      code: initialItem?.code || "",
      name: initialItem?.name || "",
      chemicalId: initialItem?.chemicalId || null,
      isLoose: initialIsLoose,
      uom: initialItem
        ? initialItem.uom.toUpperCase()
        : initialIsLoose
          ? "L"
          : "DRUM",
      brandId: initialItem?.brandId ?? null,
      packSize: initialIsLoose ? null : initialItem?.packSize ?? null,
      packUnit: initialIsLoose
        ? null
        : initialItem?.packUnit
          ? initialItem.packUnit.toUpperCase()
          : null,
      canConvertToLoose: false,
      looseEquivalent:
        initialIsLoose
          ? null
          : initialItem?.looseEquivalent ?? null,
      reorderLevel: initialItem?.reorderLevel ?? null,
    },
  });

  const chemicalOptions = useMemo(() => {
    const opts = chemicals.map((c) => ({
      value: c.id,
      label: c.name,
      sublabel: c.casNo ? `CAS: ${c.casNo}` : undefined,
    }));

    if (
      initialItem?.chemicalId &&
      initialItem.chemicalName &&
      !opts.some((o) => o.value === initialItem.chemicalId)
    ) {
      opts.unshift({
        value: initialItem.chemicalId,
        label: initialItem.chemicalName,
        sublabel: undefined,
      });
    }

    return opts;
  }, [chemicals, initialItem]);

  const brandOptions = useMemo(() => {
    const opts = brands.map((b) => ({
      value: b.id,
      label: b.name,
      sublabel: b.description,
    }));

    if (
      initialItem?.brandId &&
      initialItem.brandName &&
      !opts.some((o) => o.value === initialItem.brandId)
    ) {
      opts.unshift({
        value: initialItem.brandId,
        label: initialItem.brandName,
        sublabel: undefined,
      });
    }

    return opts;
  }, [brands, initialItem]);

  const isLoose = form.watch("isLoose");

  const allowedUoms = isLoose ? LOOSE_UOMS : PACKED_UOMS;

  const handleToggleLoose = (checked: boolean) => {
    form.setValue("isLoose", checked, { shouldValidate: true });

    if (checked) {
      // Clear packed-only fields and send them as null
      form.setValue("packSize", null, { shouldValidate: true });
      form.setValue("packUnit", null, { shouldValidate: true });
      form.setValue("canConvertToLoose", false);
      form.setValue("looseEquivalent", null, { shouldValidate: true });

      const currentUom = String(form.getValues("uom") || "").toUpperCase();

      if (!(LOOSE_UOMS as readonly string[]).includes(currentUom)) {
        form.setValue("uom", "L", { shouldValidate: true });
      }
    } else {
      form.setValue("canConvertToLoose", true);
      const currentUom = String(form.getValues("uom") || "").toUpperCase();

      if (!(PACKED_UOMS as readonly string[]).includes(currentUom)) {
        form.setValue("uom", "DRUM", { shouldValidate: true });
      }
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;

    const created = await saveBrand.mutateAsync({ name: newBrandName.trim() });

    form.setValue("brandId", created.id, { shouldValidate: true });
    setNewBrandName("");
    setBrandModalOpen(false);
  };

  const onSubmit = async (values: ItemDtoOutput) => {
    await saveItem.mutateAsync({
      id: initialItem?.id,
      code: values.code,
      name: values.name,
      chemicalId: values.chemicalId || "",
      isLoose: values.isLoose,
      uom: values.uom,
      brandId: values.brandId ?? null,
      packSize: values.isLoose ? null : values.packSize ?? null,
      packUnit: values.isLoose ? null : values.packUnit ?? null,
      canConvertToLoose:
        !values.isLoose &&
        values.looseEquivalent !== null &&
        values.looseEquivalent !== undefined &&
        values.looseEquivalent > 0,
      looseEquivalent:
        values.isLoose
          ? null
          : values.looseEquivalent ?? null,
      reorderLevel:
        values.reorderLevel !== null &&
        values.reorderLevel !== undefined &&
        values.reorderLevel > 0
          ? Number(values.reorderLevel)
          : null,
      status: initialItem?.status ?? "active",
    });
    router.push("/items");
  };

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title={initialItem ? `Edit Item: ${initialItem.name}` : "New Item"}
        description="Define chemical item details, unit of measure, pack size, and conversion settings."
        backHref="/items"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <Card className="border-[#E3E8F0] dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-[#0D3C75] dark:text-slate-100">
                Item Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. METH-PON-160" {...field} value={String(field.value ?? "")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Methanol Ponpure 160kg" {...field} value={String(field.value ?? "")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="chemicalId"
                render={({ field, fieldState }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Chemical</FormLabel>
                    <FormControl>
                      <SearchableCombobox
                        options={chemicalOptions}
                        value={String(field.value ?? "")}
                        onChange={(val) => field.onChange(val || null)}
                        placeholder="Select chemical (optional)..."
                        allowClear
                        onSearchChange={setChemSearch}
                        isLoading={isFetchingChemicals}
                        error={Boolean(fieldState.error)}
                      />
                    </FormControl>
                    <FormDescription>
                      Optional — leave blank for unrelated items.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Is loose switch positioned directly above UOM */}
              <FormField
                control={form.control}
                name="isLoose"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border border-[#E3E8F0] dark:border-slate-700 p-3.5 sm:col-span-2">
                    <div>
                      <FormLabel className="text-sm font-medium">Is loose</FormLabel>
                      <FormDescription className="text-xs">
                        {field.value
                          ? "Loose item: UOM is L or KG, quantities allow up to 3 decimals, and loose equivalent is not allowed."
                          : "Packed item: UOM is DRUM, PACK, or UNIT; Pack Size & Pack Size Unit must be provided together."}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={handleToggleLoose}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="uom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>UOM *</FormLabel>
                    <Select
                      value={String(field.value || "")}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select UOM" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {allowedUoms.map((u) => (
                          <SelectItem key={u} value={u}>
                            {u}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {isLoose
                        ? "Loose items allow L or KG (quantities up to 3 decimals)."
                        : "Packed items allow DRUM, PACK, or UNIT."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="brandId"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Brand</FormLabel>
                      <button
                        type="button"
                        onClick={() => setBrandModalOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                      >
                        <Plus className="h-3 w-3" />
                        add brand
                      </button>
                    </div>
                    <FormControl>
                      <SearchableCombobox
                        options={brandOptions}
                        value={String(field.value ?? "")}
                        onChange={(val) => field.onChange(val || null)}
                        placeholder="Select brand (optional)..."
                        allowClear
                        onSearchChange={setBrandSearch}
                        isLoading={isFetchingBrands}
                        error={Boolean(fieldState.error)}
                        onCreateNew={(term) => {
                          setNewBrandName(term);
                          setBrandModalOpen(true);
                        }}
                        createNewLabel="+ Add new brand"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!isLoose && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="packSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pack Size</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.001"
                              min={0}
                              placeholder="e.g. 160"
                              value={
                                field.value === null || field.value === undefined
                                  ? ""
                                  : String(field.value)
                              }
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value)
                                )
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="packUnit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pack Size Unit</FormLabel>
                          <Select
                            value={field.value ? String(field.value) : "__NONE__"}
                            onValueChange={(val) =>
                              field.onChange(val === "__NONE__" ? null : val)
                            }
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Unit" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="__NONE__">None</SelectItem>
                              {ALL_ITEM_UOMS.map((u) => (
                                <SelectItem key={u} value={u}>
                                  {u}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                    <FormField
                      control={form.control}
                      name="looseEquivalent"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Loose equivalent</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.001"
                              min={0}
                              placeholder="e.g. 200"
                              value={
                                field.value === null || field.value === undefined
                                  ? ""
                                  : String(field.value)
                              }
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value)
                                )
                              }
                            />
                          </FormControl>
                          <FormDescription>
                            Optional — 1 {String(form.watch("uom") || "pack").toLowerCase()} = how many loose L/kg?
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </>
              )}

              <FormField
                control={form.control}
                name="reorderLevel"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Low Stock Alert Level</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step={isLoose ? "0.001" : "1"}
                        placeholder={isLoose ? "Default: 100" : "Default: 5"}
                        value={
                          field.value === null || field.value === undefined
                            ? ""
                            : String(field.value)
                        }
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? null
                              : Number(e.target.value)
                          )
                        }
                      />
                    </FormControl>
                    <FormDescription>
                      Optional threshold for Dashboard low-stock alerts (defaults to 5 packed / 100 loose).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <Button type="button" variant="outline" asChild>
              <Link href="/items">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={saveItem.isPending}
              className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
            >
              {saveItem.isPending
                ? "Saving..."
                : initialItem
                  ? "Update Item"
                  : "Save Item"}
            </Button>
          </div>
        </form>
      </Form>

      <Dialog open={brandModalOpen} onOpenChange={setBrandModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Quick Add Brand</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddBrand} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Brand Name *</label>
              <Input
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="e.g. Ponpure"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBrandModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saveBrand.isPending || !newBrandName.trim()}
                className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
              >
                {saveBrand.isPending ? "Adding..." : "Add Brand"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}