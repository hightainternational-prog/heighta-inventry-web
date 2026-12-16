"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { API_ENDPOINTS } from "@/lib/api/api-endpoints";
import api from "@/lib/axios";
import { queryKeys } from "@/lib/constants/queryKeys";
import { useInventoryStore } from "@/store/inventoryStore";
import type {
  Brand,
  Chemical,
  Conversion,
  ConversionPreviewRequest,
  ConversionPreviewResponse,
  Customer,
  EntityStatus,
  Item,
  Location,
  Production,
  Purchase,
  Sale,
  StockBalance,
  StockMovement,
  Supplier,
  Transfer,
} from "@/types/inventory";

export const isApiConnected = Boolean(
  process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL
);

const unwrap = <T>(payload: any): T => (payload?.data !== undefined ? payload.data : payload);

export function useLocations() {
  const storeLocations = useInventoryStore((s) => s.locations);

  return useQuery<Location[]>({
    queryKey: queryKeys.locations,
    queryFn: async () => {
      if (!isApiConnected) return storeLocations;

      const res = await api.get(API_ENDPOINTS.locations.BASE);

      return unwrap<Location[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeLocations,
  });
}

export function useSaveLocation() {
  const qc = useQueryClient();
  const saveLocation = useInventoryStore((s) => s.saveLocation);

  return useMutation({
    mutationFn: async (data: Omit<Location, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveLocation(data);

      const res = data.id
        ? await api.put(API_ENDPOINTS.locations.BY_ID(data.id), data)
        : await api.post(API_ENDPOINTS.locations.BASE, data);

      return unwrap<Location>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.locations });
      toast.success(vars.id ? "Warehouse location updated." : "Warehouse location added.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save location.");
    },
  });
}

export function useToggleLocationStatus() {
  const qc = useQueryClient();
  const toggleLocationStatus = useInventoryStore((s) => s.toggleLocationStatus);

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EntityStatus }) => {
      if (!isApiConnected) {
        toggleLocationStatus(id, status);

        return;
      }

      await api.patch(API_ENDPOINTS.locations.TOGGLE(id), { status });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.locations });
      toast.success(`Location ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update location.");
    },
  });
}

export function useBrands() {
  const storeBrands = useInventoryStore((s) => s.brands);

  return useQuery<Brand[]>({
    queryKey: queryKeys.brands,
    queryFn: async () => {
      if (!isApiConnected) return storeBrands;

      const res = await api.get(API_ENDPOINTS.brands.BASE);

      return unwrap<Brand[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeBrands,
  });
}

export function useSaveBrand() {
  const qc = useQueryClient();
  const saveBrand = useInventoryStore((s) => s.saveBrand);

  return useMutation({
    mutationFn: async (data: Omit<Brand, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveBrand(data);

      const res = data.id
        ? await api.put(API_ENDPOINTS.brands.BY_ID(data.id), data)
        : await api.post(API_ENDPOINTS.brands.BASE, data);

      return unwrap<Brand>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.brands });
      toast.success(vars.id ? "Brand updated." : "Brand added.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save brand.");
    },
  });
}

export function useDeleteBrand() {
  const qc = useQueryClient();
  const deleteBrand = useInventoryStore((s) => s.deleteBrand);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        deleteBrand(id);

        return;
      }

      await api.delete(API_ENDPOINTS.brands.BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.brands });
      toast.success("Brand deleted.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to delete brand.");
    },
  });
}

export function useChemicals() {
  const storeChemicals = useInventoryStore((s) => s.chemicals);

  return useQuery<Chemical[]>({
    queryKey: queryKeys.chemicals,
    queryFn: async () => {
      if (!isApiConnected) return storeChemicals;

      const res = await api.get(API_ENDPOINTS.chemicals.BASE);

      return unwrap<Chemical[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeChemicals,
  });
}

export function useSaveChemical() {
  const qc = useQueryClient();
  const saveChemical = useInventoryStore((s) => s.saveChemical);

  return useMutation({
    mutationFn: async (data: Omit<Chemical, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveChemical(data);

      const res = data.id
        ? await api.put(API_ENDPOINTS.chemicals.BY_ID(data.id), data)
        : await api.post(API_ENDPOINTS.chemicals.BASE, data);

      return unwrap<Chemical>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.chemicals });
      toast.success(vars.id ? "Chemical updated." : "Chemical added.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save chemical.");
    },
  });
}

export function useDeleteChemical() {
  const qc = useQueryClient();
  const deleteChemical = useInventoryStore((s) => s.deleteChemical);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        deleteChemical(id);

        return;
      }

      await api.delete(API_ENDPOINTS.chemicals.BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.chemicals });
      toast.success("Chemical deleted.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to delete chemical.");
    },
  });
}

export function useItems() {
  const storeItems = useInventoryStore((s) => s.items);

  return useQuery<Item[]>({
    queryKey: queryKeys.items,
    queryFn: async () => {
      if (!isApiConnected) return storeItems;

      const res = await api.get(API_ENDPOINTS.items.BASE);

      return unwrap<Item[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeItems,
  });
}

export function useSaveItem() {
  const qc = useQueryClient();
  const saveItem = useInventoryStore((s) => s.saveItem);

  return useMutation({
    mutationFn: async (data: Omit<Item, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveItem(data);

      const res = data.id
        ? await api.put(API_ENDPOINTS.items.BY_ID(data.id), data)
        : await api.post(API_ENDPOINTS.items.BASE, data);

      return unwrap<Item>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.items });
      toast.success(vars.id ? "Item updated." : "Item created.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save item.");
    },
  });
}

export function useToggleItemStatus() {
  const qc = useQueryClient();
  const toggleItemStatus = useInventoryStore((s) => s.toggleItemStatus);

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EntityStatus }) => {
      if (!isApiConnected) {
        toggleItemStatus(id, status);

        return;
      }

      await api.patch(API_ENDPOINTS.items.TOGGLE(id), { status });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.items });
      toast.success(`Item ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update item status.");
    },
  });
}

export function useSuppliers() {
  const storeSuppliers = useInventoryStore((s) => s.suppliers);

  return useQuery<Supplier[]>({
    queryKey: queryKeys.suppliers,
    queryFn: async () => {
      if (!isApiConnected) return storeSuppliers;

      const res = await api.get(API_ENDPOINTS.suppliers.BASE);

      return unwrap<Supplier[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeSuppliers,
  });
}

export function useSaveSupplier() {
  const qc = useQueryClient();
  const saveSupplier = useInventoryStore((s) => s.saveSupplier);

  return useMutation({
    mutationFn: async (data: Omit<Supplier, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveSupplier(data);

      const res = data.id
        ? await api.put(API_ENDPOINTS.suppliers.BY_ID(data.id), data)
        : await api.post(API_ENDPOINTS.suppliers.BASE, data);

      return unwrap<Supplier>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers });
      toast.success(vars.id ? "Supplier updated." : "Supplier added.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save supplier.");
    },
  });
}

export function useToggleSupplierStatus() {
  const qc = useQueryClient();
  const toggleSupplierStatus = useInventoryStore((s) => s.toggleSupplierStatus);

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EntityStatus }) => {
      if (!isApiConnected) {
        toggleSupplierStatus(id, status);

        return;
      }

      await api.patch(API_ENDPOINTS.suppliers.TOGGLE(id), { status });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers });
      toast.success(`Supplier ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update supplier.");
    },
  });
}

export function useCustomers() {
  const storeCustomers = useInventoryStore((s) => s.customers);

  return useQuery<Customer[]>({
    queryKey: queryKeys.customers,
    queryFn: async () => {
      if (!isApiConnected) return storeCustomers;

      const res = await api.get(API_ENDPOINTS.customers.BASE);

      return unwrap<Customer[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeCustomers,
  });
}

export function useSaveCustomer() {
  const qc = useQueryClient();
  const saveCustomer = useInventoryStore((s) => s.saveCustomer);

  return useMutation({
    mutationFn: async (data: Omit<Customer, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveCustomer(data);

      const res = data.id
        ? await api.put(API_ENDPOINTS.customers.BY_ID(data.id), data)
        : await api.post(API_ENDPOINTS.customers.BASE, data);

      return unwrap<Customer>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.customers });
      toast.success(vars.id ? "Customer updated." : "Customer added.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save customer.");
    },
  });
}

export function useToggleCustomerStatus() {
  const qc = useQueryClient();
  const toggleCustomerStatus = useInventoryStore((s) => s.toggleCustomerStatus);

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EntityStatus }) => {
      if (!isApiConnected) {
        toggleCustomerStatus(id, status);

        return;
      }

      await api.patch(API_ENDPOINTS.customers.TOGGLE(id), { status });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.customers });
      toast.success(`Customer ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update customer.");
    },
  });
}

export function useStock() {
  const storeStock = useInventoryStore((s) => s.stock);

  return useQuery<StockBalance[]>({
    queryKey: queryKeys.stock,
    queryFn: async () => {
      if (!isApiConnected) return storeStock;

      const res = await api.get(API_ENDPOINTS.stock.BASE);

      return unwrap<StockBalance[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeStock,
  });
}

export function useMovements() {
  const storeMovements = useInventoryStore((s) => s.movements);

  return useQuery<StockMovement[]>({
    queryKey: queryKeys.movements,
    queryFn: async () => {
      if (!isApiConnected) return storeMovements;

      const res = await api.get(API_ENDPOINTS.stock.MOVEMENTS);

      return unwrap<StockMovement[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeMovements,
  });
}

export function usePurchases() {
  const storePurchases = useInventoryStore((s) => s.purchases);

  return useQuery<Purchase[]>({
    queryKey: queryKeys.purchases,
    queryFn: async () => {
      if (!isApiConnected) return storePurchases;

      const res = await api.get(API_ENDPOINTS.purchases.BASE);

      return unwrap<Purchase[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storePurchases,
  });
}

export function useCreatePurchase() {
  const qc = useQueryClient();
  const createPurchase = useInventoryStore((s) => s.createPurchase);

  return useMutation({
    mutationFn: async (data: Omit<Purchase, "id" | "status" | "createdAt">) => {
      if (!isApiConnected) return createPurchase(data);

      const res = await api.post(API_ENDPOINTS.purchases.BASE, data);

      return unwrap<Purchase>(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchases });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Purchase recorded and stock updated.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to record purchase.");
    },
  });
}

export function useCancelPurchase() {
  const qc = useQueryClient();
  const cancelPurchase = useInventoryStore((s) => s.cancelPurchase);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        cancelPurchase(id);

        return;
      }

      await api.post(API_ENDPOINTS.purchases.CANCEL(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchases });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Purchase cancelled and stock reversed.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Cannot cancel purchase.");
    },
  });
}

export function useSales() {
  const storeSales = useInventoryStore((s) => s.sales);

  return useQuery<Sale[]>({
    queryKey: queryKeys.sales,
    queryFn: async () => {
      if (!isApiConnected) return storeSales;

      const res = await api.get(API_ENDPOINTS.sales.BASE);

      return unwrap<Sale[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeSales,
  });
}

export function useCreateSale() {
  const qc = useQueryClient();
  const createSale = useInventoryStore((s) => s.createSale);

  return useMutation({
    mutationFn: async (data: Omit<Sale, "id" | "status" | "createdAt">) => {
      if (!isApiConnected) return createSale(data);

      const res = await api.post(API_ENDPOINTS.sales.BASE, data);

      return unwrap<Sale>(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sales });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Sale recorded and stock deducted.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to record sale.");
    },
  });
}

export function useCancelSale() {
  const qc = useQueryClient();
  const cancelSale = useInventoryStore((s) => s.cancelSale);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        cancelSale(id);

        return;
      }

      await api.post(API_ENDPOINTS.sales.CANCEL(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sales });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Sale cancelled and stock restored.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Cannot cancel sale.");
    },
  });
}

export function useTransfers() {
  const storeTransfers = useInventoryStore((s) => s.transfers);

  return useQuery<Transfer[]>({
    queryKey: queryKeys.transfers,
    queryFn: async () => {
      if (!isApiConnected) return storeTransfers;

      const res = await api.get(API_ENDPOINTS.transfers.BASE);

      return unwrap<Transfer[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeTransfers,
  });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  const createTransfer = useInventoryStore((s) => s.createTransfer);

  return useMutation({
    mutationFn: async (
      data: Omit<Transfer, "id" | "status" | "createdAt" | "transferNo"> & {
        transferNo?: string;
      }
    ) => {
      if (!isApiConnected) return createTransfer(data);

      const res = await api.post(API_ENDPOINTS.transfers.BASE, data);

      return unwrap<Transfer>(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.transfers });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Transfer completed successfully.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to create transfer.");
    },
  });
}

export function useCancelTransfer() {
  const qc = useQueryClient();
  const cancelTransfer = useInventoryStore((s) => s.cancelTransfer);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        cancelTransfer(id);

        return;
      }

      await api.post(API_ENDPOINTS.transfers.CANCEL(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.transfers });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Transfer cancelled and stock reversed.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Cannot cancel transfer.");
    },
  });
}

export function useConversions() {
  const storeConversions = useInventoryStore((s) => s.conversions);

  return useQuery<Conversion[]>({
    queryKey: queryKeys.conversions,
    queryFn: async () => {
      if (!isApiConnected) return storeConversions;

      const res = await api.get(API_ENDPOINTS.conversions.BASE);

      return unwrap<Conversion[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeConversions,
  });
}

export function usePreviewConversion() {
  const previewConversion = useInventoryStore((s) => s.previewConversion);

  return useMutation<ConversionPreviewResponse, Error, ConversionPreviewRequest>({
    mutationFn: async (req) => {
      if (!isApiConnected) return previewConversion(req);

      const res = await api.post(API_ENDPOINTS.conversions.PREVIEW, req);

      return unwrap<ConversionPreviewResponse>(res.data);
    },
  });
}

export function useCreateConversion() {
  const qc = useQueryClient();
  const createConversion = useInventoryStore((s) => s.createConversion);

  return useMutation({
    mutationFn: async (
      data: ConversionPreviewRequest & { date: string; note?: string }
    ) => {
      if (!isApiConnected) return createConversion(data);

      const res = await api.post(API_ENDPOINTS.conversions.BASE, data);

      return unwrap<Conversion>(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.conversions });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Stock conversion completed.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Conversion failed.");
    },
  });
}

export function useCancelConversion() {
  const qc = useQueryClient();
  const cancelConversion = useInventoryStore((s) => s.cancelConversion);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        cancelConversion(id);

        return;
      }

      await api.post(API_ENDPOINTS.conversions.CANCEL(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.conversions });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Conversion cancelled and stock restored.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Cannot cancel conversion.");
    },
  });
}

export function useProductions() {
  const storeProductions = useInventoryStore((s) => s.productions);

  return useQuery<Production[]>({
    queryKey: queryKeys.productions,
    queryFn: async () => {
      if (!isApiConnected) return storeProductions;

      const res = await api.get(API_ENDPOINTS.productions.BASE);

      return unwrap<Production[]>(res.data);
    },
    initialData: isApiConnected ? undefined : storeProductions,
  });
}

export function useCreateProduction() {
  const qc = useQueryClient();
  const createProduction = useInventoryStore((s) => s.createProduction);

  return useMutation({
    mutationFn: async (data: Omit<Production, "id" | "status" | "createdAt">) => {
      if (!isApiConnected) return createProduction(data);

      const res = await api.post(API_ENDPOINTS.productions.BASE, data);

      return unwrap<Production>(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.productions });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Production job card saved.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Production failed.");
    },
  });
}

export function useCancelProduction() {
  const qc = useQueryClient();
  const cancelProduction = useInventoryStore((s) => s.cancelProduction);

  return useMutation({
    mutationFn: async (id: string) => {
      if (!isApiConnected) {
        cancelProduction(id);

        return;
      }

      await api.post(API_ENDPOINTS.productions.CANCEL(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.productions });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      toast.success("Production cancelled and stock restored.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Cannot cancel production.");
    },
  });
}
