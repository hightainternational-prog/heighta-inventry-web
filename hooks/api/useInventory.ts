"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { API_ENDPOINTS } from "@/lib/api/api-endpoints";
import api from "@/lib/axios";
import { queryKeys } from "@/lib/constants/queryKeys";
import { useInventoryStore } from "@/store/inventoryStore";
import type { Page } from "@/types/common";
import type {
  Brand,
  Chemical,
  Conversion,
  ConversionDirection,
  ConversionPreviewRequest,
  ConversionPreviewResponse,
  ConversionsPageQuery,
  Customer,
  DashboardSummary,
  DocumentStatus,
  EntityStatus,
  Item,
  ItemsPageQuery,
  Location,
  MovementsPageQuery,
  Production,
  ProductionInputLine,
  ProductionPreviewRequest,
  ProductionPreviewResponse,
  ProductionsPageQuery,
  Purchase,
  PurchasesPageQuery,
  Sale,
  SalesPageQuery,
  StockBalance,
  StockMovement,
  StockPageQuery,
  Supplier,
  TransactionLineItem,
  Transfer,
  TransfersPageQuery,
} from "@/types/inventory";

export const isApiConnected = Boolean(
  process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL
);

const unwrap = <T>(payload: any): T => (payload?.data !== undefined ? payload.data : payload);

const unwrapList = <T>(payload: any): T[] => {
  const data = unwrap<any>(payload);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const normalizeStatus = (row: any): EntityStatus => {
  if (typeof row?.isActive === "boolean") {
    return row.isActive ? "active" : "inactive";
  }

  return row?.status === "inactive" ? "inactive" : "active";
};

const normalizeLocation = (row: any): Location => ({
  id: row.id,
  code: row.code,
  name: row.name,
  address: row.address ?? "",
  status: normalizeStatus(row),
  createdAt: row.createdAt ?? new Date().toISOString(),
});

const normalizeSupplier = (row: any): Supplier => ({
  id: row.id,
  code: row.code,
  name: row.name,
  address: row.address ?? "",
  contactNo: row.contactNo ?? "",
  email: row.email ?? "",
  status: normalizeStatus(row),
  createdAt: row.createdAt ?? new Date().toISOString(),
});

const normalizeCustomer = (row: any): Customer => ({
  id: row.id,
  code: row.code,
  name: row.name,
  address: row.address ?? "",
  contactNo: row.contactNo ?? "",
  email: row.email ?? "",
  status: normalizeStatus(row),
  createdAt: row.createdAt ?? new Date().toISOString(),
});

const normalizeItem = (row: any): Item => {
  const isLoose = Boolean(row.isLoose);
  const looseEq =
    row.looseEquivalent !== null && row.looseEquivalent !== undefined
      ? Number(row.looseEquivalent)
      : null;
  const status = normalizeStatus(row);
  const code = row.itemCode ?? row.code ?? "";
  const name = row.itemName ?? row.name ?? "";
  const packUnit = !isLoose ? row.packSizeUom ?? row.packUnit ?? null : null;

  return {
    id: row.id,
    code,
    itemCode: code,
    name,
    itemName: name,
    chemicalId: row.chemicalId ?? row.chemical?.id ?? "",
    chemicalName: row.chemicalName ?? row.chemical?.name,
    brandId: row.brandId ?? row.brand?.id ?? null,
    brandName: row.brandName ?? row.brand?.name,
    uom: row.uom ?? "L",
    packSize:
      !isLoose && row.packSize !== null && row.packSize !== undefined
        ? Number(row.packSize)
        : null,
    packUnit,
    packSizeUom: packUnit,
    isLoose,
    canConvertToLoose: !isLoose && looseEq !== null && looseEq > 0,
    looseEquivalent: !isLoose ? looseEq : null,
    reorderLevel:
      row.lowStockAlertLevel !== null && row.lowStockAlertLevel !== undefined
        ? Number(row.lowStockAlertLevel)
        : row.reorderLevel !== null && row.reorderLevel !== undefined
          ? Number(row.reorderLevel)
          : null,
    isActive: typeof row?.isActive === "boolean" ? row.isActive : status === "active",
    status,
    createdAt: row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updatedAt,
  };
};

const normalizeDocStatus = (status: unknown): DocumentStatus =>
  String(status ?? "").toUpperCase() === "CANCELLED" ? "cancelled" : "active";

const normalizeTransactionLine = (line: any): TransactionLineItem => ({
  id: line.id,
  itemId: line.itemId ?? line.item?.id ?? "",
  itemCode: line.itemCode ?? line.item?.itemCode ?? line.item?.code,
  itemName: line.itemName ?? line.item?.itemName ?? line.item?.name,
  uom: line.uom ?? line.item?.uom,
  qty: Number(line.qty ?? 0),
  note: line.note,
});

const normalizePurchase = (row: any): Purchase => {
  const rawLines = Array.isArray(row.lines)
    ? row.lines
    : Array.isArray(row.items)
      ? row.items
      : [];
  const items = rawLines.map(normalizeTransactionLine);
  const invNo = row.invNo ?? row.invoiceNo ?? "";

  return {
    id: row.id,
    invoiceNo: invNo,
    invNo,
    date: typeof row.date === "string" ? row.date.slice(0, 10) : "",
    supplierId: row.supplierId ?? row.supplier?.id ?? "",
    supplierCode: row.supplierCode ?? row.supplier?.code,
    supplierName: row.supplierName ?? row.supplier?.name,
    locationId: row.locationId ?? row.location?.id ?? "",
    locationCode: row.locationCode ?? row.location?.code,
    locationName: row.locationName ?? row.location?.name,
    items,
    lines: items,
    lineCount:
      typeof row.lineCount === "number"
        ? row.lineCount
        : typeof row.linesCount === "number"
          ? row.linesCount
          : typeof row._count?.lines === "number"
            ? row._count.lines
            : items.length,
    note: row.note ?? undefined,
    status: normalizeDocStatus(row.status),
    createdAt: row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updatedAt,
  };
};

const normalizeSale = (row: any): Sale => {
  const rawLines = Array.isArray(row.lines)
    ? row.lines
    : Array.isArray(row.items)
      ? row.items
      : [];
  const items = rawLines.map(normalizeTransactionLine);
  const invNo = row.invNo ?? row.invoiceNo ?? "";

  return {
    id: row.id,
    invoiceNo: invNo,
    invNo,
    date: typeof row.date === "string" ? row.date.slice(0, 10) : "",
    customerId: row.customerId ?? row.customer?.id ?? "",
    customerCode: row.customerCode ?? row.customer?.code,
    customerName: row.customerName ?? row.customer?.name,
    locationId: row.locationId ?? row.location?.id ?? "",
    locationCode: row.locationCode ?? row.location?.code,
    locationName: row.locationName ?? row.location?.name,
    items,
    lines: items,
    lineCount:
      typeof row.lineCount === "number"
        ? row.lineCount
        : typeof row.linesCount === "number"
          ? row.linesCount
          : typeof row._count?.lines === "number"
            ? row._count.lines
            : items.length,
    note: row.note ?? undefined,
    status: normalizeDocStatus(row.status),
    createdAt: row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updatedAt,
  };
};

export function useLocations(filter?: { isActive?: boolean; search?: string }) {
  const storeLocations = useInventoryStore((s) => s.locations);

  return useQuery<Location[]>({
    queryKey: filter ? [...queryKeys.locations, filter] : queryKeys.locations,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = storeLocations;

        if (filter?.isActive !== undefined) {
          const want = filter.isActive ? "active" : "inactive";

          list = list.filter((l) => l.status === want);
        }

        if (filter?.search?.trim()) {
          const q = filter.search.trim().toLowerCase();

          list = list.filter(
            (l) =>
              l.code.toLowerCase().includes(q) ||
              l.name.toLowerCase().includes(q)
          );
        }

        return list;
      }

      const res = await api.get(API_ENDPOINTS.locations.BASE, {
        params: {
          limit: 100,
          ...(filter?.isActive !== undefined ? { isActive: filter.isActive } : {}),
          ...(filter?.search?.trim() ? { search: filter.search.trim() } : {}),
        },
      });

      return unwrapList<any>(res.data).map(normalizeLocation);
    },
    initialData: isApiConnected || filter ? undefined : storeLocations,
  });
}

export function useSaveLocation() {
  const qc = useQueryClient();
  const saveLocation = useInventoryStore((s) => s.saveLocation);

  return useMutation({
    mutationFn: async (data: Omit<Location, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveLocation(data);

      const body = {
        code: data.code.trim(),
        name: data.name.trim(),
        address: (data.address || "").trim(),
      };

      const res = data.id
        ? await api.patch(API_ENDPOINTS.locations.BY_ID(data.id), body)
        : await api.post(API_ENDPOINTS.locations.BASE, body);

      return normalizeLocation(unwrap<any>(res.data));
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.locations });
      toast.success(vars.id ? "Warehouse location updated." : "Warehouse location added.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to save location.");
      }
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

      await api.patch(API_ENDPOINTS.locations.TOGGLE(id), {
        isActive: status === "active",
      });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.locations });
      toast.success(`Location ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update location.");
      }
    },
  });
}

export function useBrands(search?: string) {
  const storeBrands = useInventoryStore((s) => s.brands);
  const trimmedSearch = search?.trim() || undefined;

  return useQuery<Brand[]>({
    queryKey: trimmedSearch ? [...queryKeys.brands, trimmedSearch] : queryKeys.brands,
    queryFn: async () => {
      if (!isApiConnected) {
        if (!trimmedSearch) return storeBrands;

        const q = trimmedSearch.toLowerCase();

        return storeBrands.filter((b) => b.name.toLowerCase().includes(q));
      }

      const res = await api.get(API_ENDPOINTS.brands.BASE, {
        params: {
          limit: 100,
          ...(trimmedSearch ? { search: trimmedSearch } : {}),
        },
      });

      return unwrapList<Brand>(res.data);
    },
    initialData: isApiConnected || trimmedSearch ? undefined : storeBrands,
  });
}

export function useSaveBrand() {
  const qc = useQueryClient();
  const saveBrand = useInventoryStore((s) => s.saveBrand);

  return useMutation({
    mutationFn: async (data: Omit<Brand, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveBrand(data);

      const body = { name: data.name.trim() };

      const res = data.id
        ? await api.patch(API_ENDPOINTS.brands.BY_ID(data.id), body)
        : await api.post(API_ENDPOINTS.brands.BASE, body);

      return unwrap<Brand>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.brands });
      toast.success(vars.id ? "Brand updated." : "Brand added.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to save brand.");
      }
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
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to delete brand.");
      }
    },
  });
}

export function useChemicals(search?: string) {
  const storeChemicals = useInventoryStore((s) => s.chemicals);
  const trimmedSearch = search?.trim() || undefined;

  return useQuery<Chemical[]>({
    queryKey: trimmedSearch ? [...queryKeys.chemicals, trimmedSearch] : queryKeys.chemicals,
    queryFn: async () => {
      if (!isApiConnected) {
        if (!trimmedSearch) return storeChemicals;

        const q = trimmedSearch.toLowerCase();

        return storeChemicals.filter((c) => c.name.toLowerCase().includes(q));
      }

      const res = await api.get(API_ENDPOINTS.chemicals.BASE, {
        params: {
          limit: 100,
          ...(trimmedSearch ? { search: trimmedSearch } : {}),
        },
      });

      return unwrapList<Chemical>(res.data);
    },
    initialData: isApiConnected || trimmedSearch ? undefined : storeChemicals,
  });
}

export function useSaveChemical() {
  const qc = useQueryClient();
  const saveChemical = useInventoryStore((s) => s.saveChemical);

  return useMutation({
    mutationFn: async (data: Omit<Chemical, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveChemical(data);

      const body = { name: data.name.trim() };

      const res = data.id
        ? await api.patch(API_ENDPOINTS.chemicals.BY_ID(data.id), body)
        : await api.post(API_ENDPOINTS.chemicals.BASE, body);

      return unwrap<Chemical>(res.data);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.chemicals });
      toast.success(vars.id ? "Chemical updated." : "Chemical added.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to save chemical.");
      }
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
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to delete chemical.");
      }
    },
  });
}

export function useItems() {
  const storeItems = useInventoryStore((s) => s.items);

  return useQuery<Item[]>({
    queryKey: queryKeys.items,
    queryFn: async () => {
      if (!isApiConnected) return storeItems;

      const res = await api.get(API_ENDPOINTS.items.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeItem);
    },
    initialData: isApiConnected ? undefined : storeItems,
  });
}

export function useItemsPage(query: ItemsPageQuery, enabled = true) {
  const storeItems = useInventoryStore((s) => s.items);

  return useQuery<Page<Item>>({
    queryKey: [...queryKeys.items, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = [...storeItems];

        if (query.isActive !== undefined) {
          const wantStatus = query.isActive ? "active" : "inactive";

          list = list.filter((i) => i.status === wantStatus);
        }

        if (query.chemicalId) {
          list = list.filter((i) => i.chemicalId === query.chemicalId);
        }

        if (query.brandId) {
          list = list.filter((i) => i.brandId === query.brandId);
        }

        if (query.uom) {
          list = list.filter(
            (i) => i.uom.toUpperCase() === query.uom!.toUpperCase()
          );
        }

        if (query.isLoose !== undefined) {
          list = list.filter((i) => i.isLoose === query.isLoose);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter(
            (i) =>
              i.code.toLowerCase().includes(q) ||
              i.name.toLowerCase().includes(q)
          );
        }

        const sortBy = query.sortBy ?? "itemCode";
        const dir = query.sortOrder === "desc" ? -1 : 1;

        list.sort((a, b) => {
          const getVal = (item: Item) => {
            if (sortBy === "itemCode") return item.code;
            if (sortBy === "itemName") return item.name;
            if (sortBy === "uom") return item.uom;
            if (sortBy === "createdAt") return item.createdAt;

            return item.code;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number | boolean> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "asc";
      }

      if (query.isActive !== undefined) params.isActive = query.isActive;
      if (query.chemicalId) params.chemicalId = query.chemicalId;
      if (query.brandId) params.brandId = query.brandId;
      if (query.uom) params.uom = query.uom;
      if (query.isLoose !== undefined) params.isLoose = query.isLoose;

      const res = await api.get(API_ENDPOINTS.items.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeItem),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useItem(id?: string) {
  const storeItems = useInventoryStore((s) => s.items);

  return useQuery<Item | null>({
    queryKey: queryKeys.itemDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null;

      if (!isApiConnected) {
        return storeItems.find((i) => i.id === id) ?? null;
      }

      const res = await api.get(API_ENDPOINTS.items.BY_ID(id));

      return normalizeItem(unwrap<any>(res.data));
    },
  });
}

export function useSaveItem() {
  const qc = useQueryClient();
  const saveItem = useInventoryStore((s) => s.saveItem);

  return useMutation({
    mutationFn: async (data: Omit<Item, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveItem(data);

      const isLoose = Boolean(data.isLoose);

      const body = {
        itemCode: data.code.trim(),
        itemName: data.name.trim(),
        chemicalId: data.chemicalId || null,
        brandId: data.brandId || null,
        uom: data.uom.toUpperCase(),
        packSize: isLoose || data.packSize === null ? null : String(data.packSize),
        packSizeUom: isLoose || !data.packUnit ? null : data.packUnit.toUpperCase(),
        isLoose,
        looseEquivalent:
          isLoose ||
          data.looseEquivalent === null ||
          data.looseEquivalent === undefined
            ? null
            : String(data.looseEquivalent),
        lowStockAlertLevel:
          data.reorderLevel !== null && data.reorderLevel !== undefined
            ? String(data.reorderLevel)
            : null,
      };

      const res = data.id
        ? await api.patch(API_ENDPOINTS.items.BY_ID(data.id), body)
        : await api.post(API_ENDPOINTS.items.BASE, body);

      return normalizeItem(unwrap<any>(res.data));
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.items });
      if (vars.id) {
        qc.invalidateQueries({ queryKey: queryKeys.itemDetail(vars.id) });
      }
      toast.success(vars.id ? "Item updated." : "Item created.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to save item.");
      }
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

      await api.patch(API_ENDPOINTS.items.TOGGLE(id), {
        isActive: status === "active",
      });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.items });
      qc.invalidateQueries({ queryKey: queryKeys.itemDetail(vars.id) });
      toast.success(`Item ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update item status.");
      }
    },
  });
}

export function useSuppliers(filter?: { isActive?: boolean; search?: string }) {
  const storeSuppliers = useInventoryStore((s) => s.suppliers);

  return useQuery<Supplier[]>({
    queryKey: filter ? [...queryKeys.suppliers, filter] : queryKeys.suppliers,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = storeSuppliers;

        if (filter?.isActive !== undefined) {
          const want = filter.isActive ? "active" : "inactive";

          list = list.filter((s) => s.status === want);
        }

        if (filter?.search?.trim()) {
          const q = filter.search.trim().toLowerCase();

          list = list.filter(
            (s) =>
              s.code.toLowerCase().includes(q) ||
              s.name.toLowerCase().includes(q)
          );
        }

        return list;
      }

      const res = await api.get(API_ENDPOINTS.suppliers.BASE, {
        params: {
          limit: 100,
          ...(filter?.isActive !== undefined ? { isActive: filter.isActive } : {}),
          ...(filter?.search?.trim() ? { search: filter.search.trim() } : {}),
        },
      });

      return unwrapList<any>(res.data).map(normalizeSupplier);
    },
    initialData: isApiConnected || filter ? undefined : storeSuppliers,
  });
}

export function useSaveSupplier() {
  const qc = useQueryClient();
  const saveSupplier = useInventoryStore((s) => s.saveSupplier);

  return useMutation({
    mutationFn: async (data: Omit<Supplier, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveSupplier(data);

      const trimmedEmail = data.email?.trim();

      const body = {
        code: data.code.trim(),
        name: data.name.trim(),
        address: data.address.trim(),
        contactNo: data.contactNo.trim(),
        email: trimmedEmail || null,
      };

      const res = data.id
        ? await api.patch(API_ENDPOINTS.suppliers.BY_ID(data.id), body)
        : await api.post(API_ENDPOINTS.suppliers.BASE, body);

      return normalizeSupplier(unwrap<any>(res.data));
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers });
      toast.success(vars.id ? "Supplier updated." : "Supplier added.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to save supplier.");
      }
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

      await api.patch(API_ENDPOINTS.suppliers.TOGGLE(id), {
        isActive: status === "active",
      });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.suppliers });
      toast.success(`Supplier ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update supplier.");
      }
    },
  });
}

export function useCustomers(filter?: { isActive?: boolean; search?: string }) {
  const storeCustomers = useInventoryStore((s) => s.customers);

  return useQuery<Customer[]>({
    queryKey: filter ? [...queryKeys.customers, filter] : queryKeys.customers,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = storeCustomers;

        if (filter?.isActive !== undefined) {
          const want = filter.isActive ? "active" : "inactive";

          list = list.filter((c) => c.status === want);
        }

        if (filter?.search?.trim()) {
          const q = filter.search.trim().toLowerCase();

          list = list.filter(
            (c) =>
              c.code.toLowerCase().includes(q) ||
              c.name.toLowerCase().includes(q)
          );
        }

        return list;
      }

      const res = await api.get(API_ENDPOINTS.customers.BASE, {
        params: {
          limit: 100,
          ...(filter?.isActive !== undefined ? { isActive: filter.isActive } : {}),
          ...(filter?.search?.trim() ? { search: filter.search.trim() } : {}),
        },
      });

      return unwrapList<any>(res.data).map(normalizeCustomer);
    },
    initialData: isApiConnected || filter ? undefined : storeCustomers,
  });
}

export function useSaveCustomer() {
  const qc = useQueryClient();
  const saveCustomer = useInventoryStore((s) => s.saveCustomer);

  return useMutation({
    mutationFn: async (data: Omit<Customer, "id" | "createdAt"> & { id?: string }) => {
      if (!isApiConnected) return saveCustomer(data);

      const trimmedEmail = data.email?.trim();

      const body = {
        code: data.code.trim(),
        name: data.name.trim(),
        address: data.address.trim(),
        contactNo: data.contactNo.trim(),
        email: trimmedEmail || null,
      };

      const res = data.id
        ? await api.patch(API_ENDPOINTS.customers.BY_ID(data.id), body)
        : await api.post(API_ENDPOINTS.customers.BASE, body);

      return normalizeCustomer(unwrap<any>(res.data));
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.customers });
      toast.success(vars.id ? "Customer updated." : "Customer added.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to save customer.");
      }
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

      await api.patch(API_ENDPOINTS.customers.TOGGLE(id), {
        isActive: status === "active",
      });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.customers });
      toast.success(`Customer ${vars.status === "active" ? "activated" : "deactivated"}.`);
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update customer.");
      }
    },
  });
}

const normalizeStockBalance = (row: any): StockBalance => {
  const qtyStr =
    row.qty !== undefined && row.qty !== null ? String(row.qty) : "0";

  return {
    itemId: row.itemId ?? row.item?.id ?? "",
    itemCode: row.itemCode ?? row.item?.itemCode ?? row.item?.code,
    itemName: row.itemName ?? row.item?.itemName ?? row.item?.name,
    uom: row.uom ?? row.item?.uom,
    chemicalId: row.chemicalId ?? row.item?.chemicalId,
    locationId: row.locationId ?? row.location?.id ?? "",
    locationCode: row.locationCode ?? row.location?.code,
    locationName: row.locationName ?? row.location?.name,
    qty: Number(qtyStr),
    qtyStr,
    updatedAt: row.updatedAt,
  };
};

const normalizeStockMovement = (row: any): StockMovement => {
  const qtyChangeStr =
    row.qtyChange !== undefined && row.qtyChange !== null
      ? String(row.qtyChange)
      : "0";
  const balanceAfterStr =
    row.balanceAfter !== undefined && row.balanceAfter !== null
      ? String(row.balanceAfter)
      : "0";

  return {
    id: row.id,
    date: typeof row.date === "string" ? row.date.slice(0, 10) : "",
    type: row.type,
    referenceNo: row.referenceNo ?? row.refType ?? "",
    referenceId: row.referenceId ?? row.refId ?? "",
    refType: row.refType,
    refId: row.refId,
    userId: row.userId,
    itemId: row.itemId ?? row.item?.id ?? "",
    itemCode: row.itemCode ?? row.item?.itemCode ?? row.item?.code,
    itemName: row.itemName ?? row.item?.itemName ?? row.item?.name,
    uom: row.uom ?? row.item?.uom,
    locationId: row.locationId ?? row.location?.id ?? "",
    locationCode: row.locationCode ?? row.location?.code,
    qtyChange: Number(qtyChangeStr),
    qtyChangeStr,
    balanceAfter: Number(balanceAfterStr),
    balanceAfterStr,
    note: row.note,
    createdAt: row.createdAt ?? new Date().toISOString(),
  };
};

export function useStock() {
  const storeStock = useInventoryStore((s) => s.stock);

  return useQuery<StockBalance[]>({
    queryKey: queryKeys.stock,
    queryFn: async () => {
      if (!isApiConnected) return storeStock;

      const res = await api.get(API_ENDPOINTS.stock.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeStockBalance);
    },
    initialData: isApiConnected ? undefined : storeStock,
  });
}

export function useStockPage(query: StockPageQuery, enabled = true) {
  const storeStock = useInventoryStore((s) => s.stock);
  const storeItems = useInventoryStore((s) => s.items);
  const storeLocations = useInventoryStore((s) => s.locations);

  return useQuery<Page<StockBalance>>({
    queryKey: [...queryKeys.stock, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        const itemMap = new Map(storeItems.map((i) => [i.id, i]));
        const locMap = new Map(storeLocations.map((l) => [l.id, l]));

        let list = storeStock.map((s) => {
          const item = itemMap.get(s.itemId);
          const loc = locMap.get(s.locationId);

          return {
            ...s,
            itemCode: item?.code,
            itemName: item?.name,
            uom: item?.uom,
            chemicalId: item?.chemicalId,
            locationCode: loc?.code,
            locationName: loc?.name,
            qtyStr: String(s.qty),
          };
        });

        if (query.itemId) list = list.filter((r) => r.itemId === query.itemId);
        if (query.locationId) {
          list = list.filter((r) => r.locationId === query.locationId);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter(
            (r) =>
              (r.itemCode || "").toLowerCase().includes(q) ||
              (r.itemName || "").toLowerCase().includes(q)
          );
        }

        const sortBy = query.sortBy ?? "itemCode";
        const dir = query.sortOrder === "desc" ? -1 : 1;

        list.sort((a, b) => {
          if (sortBy === "qty") return (a.qty - b.qty) * dir;
          const getVal = (r: StockBalance) => {
            if (sortBy === "itemName") return r.itemName || "";
            if (sortBy === "locationCode") return r.locationCode || "";
            if (sortBy === "updatedAt") return r.updatedAt || "";

            return r.itemCode || "";
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "asc";
      }

      if (query.itemId) params.itemId = query.itemId;
      if (query.locationId) params.locationId = query.locationId;

      const res = await api.get(API_ENDPOINTS.stock.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeStockBalance),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useMovements() {
  const storeMovements = useInventoryStore((s) => s.movements);

  return useQuery<StockMovement[]>({
    queryKey: queryKeys.movements,
    queryFn: async () => {
      if (!isApiConnected) return storeMovements;

      const res = await api.get(API_ENDPOINTS.stock.MOVEMENTS, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeStockMovement);
    },
    initialData: isApiConnected ? undefined : storeMovements,
  });
}

export function useMovementsPage(query: MovementsPageQuery, enabled = true) {
  const storeMovements = useInventoryStore((s) => s.movements);
  const storeItems = useInventoryStore((s) => s.items);
  const storeLocations = useInventoryStore((s) => s.locations);

  return useQuery<Page<StockMovement>>({
    queryKey: [...queryKeys.movements, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        const itemMap = new Map(storeItems.map((i) => [i.id, i]));
        const locMap = new Map(storeLocations.map((l) => [l.id, l]));

        let list = storeMovements.map((m) => {
          const item = itemMap.get(m.itemId);
          const loc = locMap.get(m.locationId);

          return {
            ...m,
            itemCode: item?.code,
            itemName: item?.name,
            uom: item?.uom,
            locationCode: loc?.code,
            qtyChangeStr: String(m.qtyChange),
            balanceAfterStr: String(m.balanceAfter),
          };
        });

        if (query.itemId) list = list.filter((r) => r.itemId === query.itemId);
        if (query.locationId) {
          list = list.filter((r) => r.locationId === query.locationId);
        }

        if (query.type) list = list.filter((r) => r.type === query.type);
        if (query.from) list = list.filter((r) => r.date >= query.from!);
        if (query.to) list = list.filter((r) => r.date <= query.to!);
        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter(
            (r) =>
              (r.itemCode || "").toLowerCase().includes(q) ||
              (r.itemName || "").toLowerCase().includes(q)
          );
        }

        const sortBy = query.sortBy ?? "createdAt";
        const dir = query.sortOrder === "asc" ? 1 : -1;

        list.sort((a, b) => {
          if (sortBy === "qtyChange") return (a.qtyChange - b.qtyChange) * dir;
          const getVal = (r: StockMovement) => {
            if (sortBy === "date") return r.date;
            if (sortBy === "type") return r.type;

            return r.createdAt;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.from) params.from = query.from;
      if (query.to) params.to = query.to;
      if (query.itemId) params.itemId = query.itemId;
      if (query.locationId) params.locationId = query.locationId;
      if (query.type) params.type = query.type;

      const res = await api.get(API_ENDPOINTS.stock.MOVEMENTS, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeStockMovement),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useDashboardSummary() {
  const storeItems = useInventoryStore((s) => s.items);
  const storeLocations = useInventoryStore((s) => s.locations);
  const storeSuppliers = useInventoryStore((s) => s.suppliers);
  const storeCustomers = useInventoryStore((s) => s.customers);
  const storeStock = useInventoryStore((s) => s.stock);
  const storePurchases = useInventoryStore((s) => s.purchases);
  const storeSales = useInventoryStore((s) => s.sales);
  const storeTransfers = useInventoryStore((s) => s.transfers);
  const storeConversions = useInventoryStore((s) => s.conversions);
  const storeProductions = useInventoryStore((s) => s.productions);
  const storeMovements = useInventoryStore((s) => s.movements);

  return useQuery<DashboardSummary>({
    queryKey: queryKeys.dashboard,
    queryFn: async () => {
      if (!isApiConnected) {
        const itemMap = new Map(storeItems.map((i) => [i.id, i]));
        const locMap = new Map(storeLocations.map((l) => [l.id, l]));

        return {
          totals: {
            activeItems: storeItems.filter((i) => i.status === "active").length,
            activeLocations: storeLocations.filter((l) => l.status === "active")
              .length,
            activeSuppliers: storeSuppliers.filter((s) => s.status === "active")
              .length,
            activeCustomers: storeCustomers.filter((c) => c.status === "active")
              .length,
          },
          stockByLocation: storeLocations
            .filter((l) => l.status === "active")
            .map((l) => ({
              locationId: l.id,
              code: l.code,
              name: l.name,
              itemsInStock: storeStock.filter(
                (s) => s.locationId === l.id && s.qty > 0
              ).length,
            })),
          documentsLast30Days: {
            purchases: storePurchases.length,
            sales: storeSales.length,
            transfers: storeTransfers.length,
            conversions: storeConversions.length,
            productions: storeProductions.length,
          },
          recentMovements: storeMovements.slice(0, 10).map((m) => ({
            id: m.id,
            itemCode: itemMap.get(m.itemId)?.code || "",
            itemName: itemMap.get(m.itemId)?.name || "",
            locationCode: locMap.get(m.locationId)?.code || "",
            qtyChange: String(m.qtyChange),
            balanceAfter: String(m.balanceAfter),
            type: m.type,
            date: m.date,
            createdAt: m.createdAt,
          })),
        };
      }

      const res = await api.get(API_ENDPOINTS.dashboard.SUMMARY);

      return unwrap<DashboardSummary>(res.data);
    },
  });
}

export function usePurchases() {
  const storePurchases = useInventoryStore((s) => s.purchases);

  return useQuery<Purchase[]>({
    queryKey: queryKeys.purchases,
    queryFn: async () => {
      if (!isApiConnected) return storePurchases;

      const res = await api.get(API_ENDPOINTS.purchases.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizePurchase);
    },
    initialData: isApiConnected ? undefined : storePurchases,
  });
}

export function usePurchasesPage(query: PurchasesPageQuery, enabled = true) {
  const storePurchases = useInventoryStore((s) => s.purchases);
  const storeSuppliers = useInventoryStore((s) => s.suppliers);

  return useQuery<Page<Purchase>>({
    queryKey: [...queryKeys.purchases, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        const supMap = new Map(storeSuppliers.map((s) => [s.id, s.name]));
        let list = [...storePurchases];

        if (query.status) {
          const want = query.status === "CANCELLED" ? "cancelled" : "active";

          list = list.filter((p) => p.status === want);
        }

        if (query.supplierId) {
          list = list.filter((p) => p.supplierId === query.supplierId);
        }

        if (query.locationId) {
          list = list.filter((p) => p.locationId === query.locationId);
        }

        if (query.from) {
          list = list.filter((p) => p.date >= query.from!);
        }

        if (query.to) {
          list = list.filter((p) => p.date <= query.to!);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter((p) => {
            const supName = (p.supplierName || supMap.get(p.supplierId) || "").toLowerCase();

            return p.invoiceNo.toLowerCase().includes(q) || supName.includes(q);
          });
        }

        const sortBy = query.sortBy ?? "createdAt";
        const dir = query.sortOrder === "asc" ? 1 : -1;

        list.sort((a, b) => {
          const getVal = (p: Purchase) => {
            if (sortBy === "invNo") return p.invoiceNo;
            if (sortBy === "date") return p.date;
            if (sortBy === "status") return p.status;

            return p.createdAt;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.from) params.from = query.from;
      if (query.to) params.to = query.to;
      if (query.supplierId) params.supplierId = query.supplierId;
      if (query.locationId) params.locationId = query.locationId;
      if (query.status) params.status = query.status;

      const res = await api.get(API_ENDPOINTS.purchases.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizePurchase),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function usePurchase(id?: string) {
  const storePurchases = useInventoryStore((s) => s.purchases);

  return useQuery<Purchase | null>({
    queryKey: queryKeys.purchaseDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null;

      if (!isApiConnected) {
        return storePurchases.find((p) => p.id === id) ?? null;
      }

      const res = await api.get(API_ENDPOINTS.purchases.BY_ID(id));

      return normalizePurchase(unwrap<any>(res.data));
    },
  });
}

export function useCreatePurchase() {
  const qc = useQueryClient();
  const createPurchase = useInventoryStore((s) => s.createPurchase);

  return useMutation({
    mutationFn: async (data: Omit<Purchase, "id" | "status" | "createdAt">) => {
      if (!isApiConnected) return createPurchase(data);

      const trimmedNote = data.note?.trim();

      const body = {
        supplierId: data.supplierId,
        locationId: data.locationId,
        invNo: data.invoiceNo.trim(),
        date: data.date,
        ...(trimmedNote ? { note: trimmedNote } : {}),
        lines: data.items.map((line) => ({
          itemId: line.itemId,
          qty: String(line.qty),
        })),
      };

      const res = await api.post(API_ENDPOINTS.purchases.BASE, body);

      return normalizePurchase(unwrap<any>(res.data));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchases });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Purchase recorded and stock updated.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to record purchase.");
      }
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
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.purchases });
      qc.invalidateQueries({ queryKey: queryKeys.purchaseDetail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Purchase cancelled and stock reversed.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Cannot cancel purchase.");
      }
    },
  });
}

export function useSales() {
  const storeSales = useInventoryStore((s) => s.sales);

  return useQuery<Sale[]>({
    queryKey: queryKeys.sales,
    queryFn: async () => {
      if (!isApiConnected) return storeSales;

      const res = await api.get(API_ENDPOINTS.sales.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeSale);
    },
    initialData: isApiConnected ? undefined : storeSales,
  });
}

export function useSalesPage(query: SalesPageQuery, enabled = true) {
  const storeSales = useInventoryStore((s) => s.sales);
  const storeCustomers = useInventoryStore((s) => s.customers);

  return useQuery<Page<Sale>>({
    queryKey: [...queryKeys.sales, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        const cusMap = new Map(storeCustomers.map((c) => [c.id, c.name]));
        let list = [...storeSales];

        if (query.status) {
          const want = query.status === "CANCELLED" ? "cancelled" : "active";

          list = list.filter((s) => s.status === want);
        }

        if (query.customerId) {
          list = list.filter((s) => s.customerId === query.customerId);
        }

        if (query.locationId) {
          list = list.filter((s) => s.locationId === query.locationId);
        }

        if (query.from) {
          list = list.filter((s) => s.date >= query.from!);
        }

        if (query.to) {
          list = list.filter((s) => s.date <= query.to!);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter((s) => {
            const cusName = (s.customerName || cusMap.get(s.customerId) || "").toLowerCase();

            return s.invoiceNo.toLowerCase().includes(q) || cusName.includes(q);
          });
        }

        const sortBy = query.sortBy ?? "createdAt";
        const dir = query.sortOrder === "asc" ? 1 : -1;

        list.sort((a, b) => {
          const getVal = (s: Sale) => {
            if (sortBy === "invNo") return s.invoiceNo;
            if (sortBy === "date") return s.date;
            if (sortBy === "status") return s.status;

            return s.createdAt;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.from) params.from = query.from;
      if (query.to) params.to = query.to;
      if (query.customerId) params.customerId = query.customerId;
      if (query.locationId) params.locationId = query.locationId;
      if (query.status) params.status = query.status;

      const res = await api.get(API_ENDPOINTS.sales.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeSale),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useSale(id?: string) {
  const storeSales = useInventoryStore((s) => s.sales);

  return useQuery<Sale | null>({
    queryKey: queryKeys.saleDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null;

      if (!isApiConnected) {
        return storeSales.find((s) => s.id === id) ?? null;
      }

      const res = await api.get(API_ENDPOINTS.sales.BY_ID(id));

      return normalizeSale(unwrap<any>(res.data));
    },
  });
}

export function useCreateSale() {
  const qc = useQueryClient();
  const createSale = useInventoryStore((s) => s.createSale);

  return useMutation({
    mutationFn: async (data: Omit<Sale, "id" | "status" | "createdAt">) => {
      if (!isApiConnected) return createSale(data);

      const trimmedNote = data.note?.trim();

      const body = {
        customerId: data.customerId,
        locationId: data.locationId,
        invNo: data.invoiceNo.trim(),
        date: data.date,
        ...(trimmedNote ? { note: trimmedNote } : {}),
        lines: data.items.map((line) => ({
          itemId: line.itemId,
          qty: String(line.qty),
        })),
      };

      const res = await api.post(API_ENDPOINTS.sales.BASE, body);

      return normalizeSale(unwrap<any>(res.data));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sales });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Sale recorded and stock deducted.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to record sale.");
      }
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
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.sales });
      qc.invalidateQueries({ queryKey: queryKeys.saleDetail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Sale cancelled and stock restored.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Cannot cancel sale.");
      }
    },
  });
}

const normalizeTransfer = (row: any): Transfer => {
  const rawLines = Array.isArray(row.lines)
    ? row.lines
    : Array.isArray(row.items)
      ? row.items
      : [];
  const items = rawLines.map(normalizeTransactionLine);

  return {
    id: row.id,
    transferNo: row.transferNo ?? "",
    date: typeof row.date === "string" ? row.date.slice(0, 10) : "",
    fromLocationId: row.fromLocationId ?? row.fromLocation?.id ?? "",
    fromLocationCode: row.fromLocationCode ?? row.fromLocation?.code,
    fromLocationName: row.fromLocationName ?? row.fromLocation?.name,
    toLocationId: row.toLocationId ?? row.toLocation?.id ?? "",
    toLocationCode: row.toLocationCode ?? row.toLocation?.code,
    toLocationName: row.toLocationName ?? row.toLocation?.name,
    items,
    lines: items,
    lineCount:
      typeof row.lineCount === "number"
        ? row.lineCount
        : typeof row.linesCount === "number"
          ? row.linesCount
          : typeof row._count?.lines === "number"
            ? row._count.lines
            : items.length,
    note: row.note ?? undefined,
    status: normalizeDocStatus(row.status),
    createdAt: row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updatedAt,
  };
};

export function useTransfers() {
  const storeTransfers = useInventoryStore((s) => s.transfers);

  return useQuery<Transfer[]>({
    queryKey: queryKeys.transfers,
    queryFn: async () => {
      if (!isApiConnected) return storeTransfers;

      const res = await api.get(API_ENDPOINTS.transfers.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeTransfer);
    },
    initialData: isApiConnected ? undefined : storeTransfers,
  });
}

export function useTransfersPage(query: TransfersPageQuery, enabled = true) {
  const storeTransfers = useInventoryStore((s) => s.transfers);

  return useQuery<Page<Transfer>>({
    queryKey: [...queryKeys.transfers, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = [...storeTransfers];

        if (query.status) {
          const want = query.status === "CANCELLED" ? "cancelled" : "active";

          list = list.filter((t) => t.status === want);
        }

        if (query.fromLocationId) {
          list = list.filter((t) => t.fromLocationId === query.fromLocationId);
        }

        if (query.toLocationId) {
          list = list.filter((t) => t.toLocationId === query.toLocationId);
        }

        if (query.from) {
          list = list.filter((t) => t.date >= query.from!);
        }

        if (query.to) {
          list = list.filter((t) => t.date <= query.to!);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter((t) =>
            t.transferNo.toLowerCase().includes(q)
          );
        }

        const sortBy = query.sortBy ?? "createdAt";
        const dir = query.sortOrder === "asc" ? 1 : -1;

        list.sort((a, b) => {
          const getVal = (t: Transfer) => {
            if (sortBy === "transferNo") return t.transferNo;
            if (sortBy === "date") return t.date;
            if (sortBy === "status") return t.status;

            return t.createdAt;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.from) params.from = query.from;
      if (query.to) params.to = query.to;
      if (query.fromLocationId) params.fromLocationId = query.fromLocationId;
      if (query.toLocationId) params.toLocationId = query.toLocationId;
      if (query.status) params.status = query.status;

      const res = await api.get(API_ENDPOINTS.transfers.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeTransfer),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useTransfer(id?: string) {
  const storeTransfers = useInventoryStore((s) => s.transfers);

  return useQuery<Transfer | null>({
    queryKey: queryKeys.transferDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null;

      if (!isApiConnected) {
        return storeTransfers.find((t) => t.id === id) ?? null;
      }

      const res = await api.get(API_ENDPOINTS.transfers.BY_ID(id));

      return normalizeTransfer(unwrap<any>(res.data));
    },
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

      const trimmedNote = data.note?.trim();

      const body = {
        fromLocationId: data.fromLocationId,
        toLocationId: data.toLocationId,
        date: data.date,
        ...(trimmedNote ? { note: trimmedNote } : {}),
        lines: data.items.map((line) => ({
          itemId: line.itemId,
          qty: String(line.qty),
        })),
      };

      const res = await api.post(API_ENDPOINTS.transfers.BASE, body);

      return normalizeTransfer(unwrap<any>(res.data));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.transfers });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Transfer completed successfully.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to create transfer.");
      }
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
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.transfers });
      qc.invalidateQueries({ queryKey: queryKeys.transferDetail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Transfer cancelled and stock reversed.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Cannot cancel transfer.");
      }
    },
  });
}

const toApiConversionDirection = (
  dir: ConversionDirection | string
): "PACK_TO_LOOSE" | "LOOSE_TO_PACK" =>
  String(dir).toUpperCase() === "LOOSE_TO_PACK"
    ? "LOOSE_TO_PACK"
    : "PACK_TO_LOOSE";

const fromApiConversionDirection = (dir: unknown): ConversionDirection =>
  String(dir ?? "").toUpperCase() === "LOOSE_TO_PACK"
    ? "loose_to_pack"
    : "pack_to_loose";

const normalizeConversion = (row: any): Conversion => {
  const fromQtyStr =
    row.fromQty !== undefined && row.fromQty !== null
      ? String(row.fromQty)
      : row.qty !== undefined && row.qty !== null
        ? String(row.qty)
        : "0";
  const toQtyStr =
    row.toQty !== undefined && row.toQty !== null ? String(row.toQty) : "0";

  return {
    id: row.id,
    conversionNo: row.conversionNo ?? "",
    date: typeof row.date === "string" ? row.date.slice(0, 10) : "",
    locationId: row.locationId ?? row.location?.id ?? "",
    locationCode: row.locationCode ?? row.location?.code,
    locationName: row.locationName ?? row.location?.name,
    direction: fromApiConversionDirection(row.direction),
    fromItemId: row.fromItemId ?? row.fromItem?.id ?? "",
    fromItemCode: row.fromItemCode ?? row.fromItem?.itemCode ?? row.fromItem?.code,
    fromItemName: row.fromItemName ?? row.fromItem?.itemName ?? row.fromItem?.name,
    fromUom: row.fromUom ?? row.fromItemUom ?? row.fromItem?.uom,
    toItemId: row.toItemId ?? row.toItem?.id ?? "",
    toItemCode: row.toItemCode ?? row.toItem?.itemCode ?? row.toItem?.code,
    toItemName: row.toItemName ?? row.toItem?.itemName ?? row.toItem?.name,
    toUom: row.toUom ?? row.toItemUom ?? row.toItem?.uom,
    fromQty: Number(fromQtyStr),
    toQty: Number(toQtyStr),
    fromQtyStr,
    toQtyStr,
    factorUsed:
      row.factorUsed !== undefined && row.factorUsed !== null
        ? String(row.factorUsed)
        : undefined,
    note: row.note ?? undefined,
    status: normalizeDocStatus(row.status),
    createdAt: row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updatedAt,
  };
};

const buildConversionBody = (
  req: ConversionPreviewRequest & { date?: string; note?: string }
) => {
  const trimmedNote = req.note?.trim();
  const fromQty = (req.fromQty ?? String(req.qty)).trim();

  return {
    locationId: req.locationId,
    date: req.date || new Date().toISOString().slice(0, 10),
    direction: toApiConversionDirection(req.direction),
    fromItemId: req.fromItemId,
    toItemId: req.toItemId,
    fromQty,
    ...(trimmedNote ? { note: trimmedNote } : {}),
  };
};

export function useConversions() {
  const storeConversions = useInventoryStore((s) => s.conversions);

  return useQuery<Conversion[]>({
    queryKey: queryKeys.conversions,
    queryFn: async () => {
      if (!isApiConnected) return storeConversions;

      const res = await api.get(API_ENDPOINTS.conversions.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeConversion);
    },
    initialData: isApiConnected ? undefined : storeConversions,
  });
}

export function useConversionsPage(query: ConversionsPageQuery, enabled = true) {
  const storeConversions = useInventoryStore((s) => s.conversions);

  return useQuery<Page<Conversion>>({
    queryKey: [...queryKeys.conversions, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = [...storeConversions];

        if (query.status) {
          const want = query.status === "CANCELLED" ? "cancelled" : "active";

          list = list.filter((c) => c.status === want);
        }

        if (query.locationId) {
          list = list.filter((c) => c.locationId === query.locationId);
        }

        if (query.direction) {
          const wantDir = fromApiConversionDirection(query.direction);

          list = list.filter((c) => c.direction === wantDir);
        }

        if (query.from) {
          list = list.filter((c) => c.date >= query.from!);
        }

        if (query.to) {
          list = list.filter((c) => c.date <= query.to!);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter(
            (c) =>
              c.conversionNo.toLowerCase().includes(q) ||
              (c.fromItemName || "").toLowerCase().includes(q) ||
              (c.toItemName || "").toLowerCase().includes(q)
          );
        }

        const sortBy = query.sortBy ?? "createdAt";
        const dir = query.sortOrder === "asc" ? 1 : -1;

        list.sort((a, b) => {
          const getVal = (c: Conversion) => {
            if (sortBy === "conversionNo") return c.conversionNo;
            if (sortBy === "date") return c.date;
            if (sortBy === "status") return c.status;

            return c.createdAt;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.from) params.from = query.from;
      if (query.to) params.to = query.to;
      if (query.locationId) params.locationId = query.locationId;
      if (query.direction) params.direction = query.direction;
      if (query.status) params.status = query.status;

      const res = await api.get(API_ENDPOINTS.conversions.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeConversion),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useConversion(id?: string) {
  const storeConversions = useInventoryStore((s) => s.conversions);

  return useQuery<Conversion | null>({
    queryKey: queryKeys.conversionDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null;

      if (!isApiConnected) {
        return storeConversions.find((c) => c.id === id) ?? null;
      }

      const res = await api.get(API_ENDPOINTS.conversions.BY_ID(id));

      return normalizeConversion(unwrap<any>(res.data));
    },
  });
}

export function usePreviewConversion() {
  const previewConversion = useInventoryStore((s) => s.previewConversion);

  return useMutation<ConversionPreviewResponse, any, ConversionPreviewRequest>({
    mutationFn: async (req) => {
      if (!isApiConnected) return previewConversion(req);

      const body = buildConversionBody(req);
      const res = await api.post(API_ENDPOINTS.conversions.PREVIEW, body);
      const data = unwrap<any>(res.data);

      const sufficient = Boolean(data?.stock?.sufficient);
      const fromQtyStr = String(data?.fromQty ?? body.fromQty);
      const toQtyStr = String(data?.toQty ?? "");
      const fromUom = data?.fromItem?.uom ?? "";
      const toUom = data?.toItem?.uom ?? "";

      return {
        valid: sufficient,
        error: sufficient ? undefined : "Insufficient stock for conversion.",
        summaryText:
          toQtyStr && fromUom && toUom
            ? `${fromQtyStr} ${fromUom} → ${toQtyStr} ${toUom}`
            : "",
        direction: data?.direction,
        fromItem: data?.fromItem,
        toItem: data?.toItem,
        fromQty: fromQtyStr,
        toQty: toQtyStr,
        factorUsed:
          data?.factorUsed !== undefined && data?.factorUsed !== null
            ? String(data.factorUsed)
            : undefined,
        stock: data?.stock
          ? {
              available: String(data.stock.available ?? "0"),
              required: String(data.stock.required ?? fromQtyStr),
              sufficient,
            }
          : undefined,
        fromStockBefore: Number(data?.stock?.available ?? 0),
        fromStockAfter: 0,
        toStockBefore: 0,
        toStockAfter: 0,
      };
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

      const body = buildConversionBody(data);
      const res = await api.post(API_ENDPOINTS.conversions.BASE, body);

      return normalizeConversion(unwrap<any>(res.data));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.conversions });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Stock conversion completed.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Conversion failed.");
      }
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
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.conversions });
      qc.invalidateQueries({ queryKey: queryKeys.conversionDetail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Conversion cancelled and stock restored.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Cannot cancel conversion.");
      }
    },
  });
}

const normalizeProductionInputLine = (line: any): ProductionInputLine => {
  const qtyPerUnitStr =
    line.qtyPerUnit !== undefined && line.qtyPerUnit !== null
      ? String(line.qtyPerUnit)
      : "0";
  const totalQtyStr =
    line.totalQty !== undefined && line.totalQty !== null
      ? String(line.totalQty)
      : "0";

  return {
    id: line.id,
    itemId: line.itemId ?? line.item?.id ?? "",
    itemCode: line.itemCode ?? line.item?.itemCode ?? line.item?.code,
    itemName: line.itemName ?? line.item?.itemName ?? line.item?.name,
    uom: line.uom ?? line.item?.uom,
    qtyPerUnit: Number(qtyPerUnitStr),
    totalQty: Number(totalQtyStr),
    qtyPerUnitStr,
    totalQtyStr,
  };
};

const normalizeProduction = (row: any): Production => {
  const rawLines = Array.isArray(row.lines)
    ? row.lines
    : Array.isArray(row.inputs)
      ? row.inputs
      : [];
  const inputs = rawLines.map(normalizeProductionInputLine);
  const outputQtyStr =
    row.outputQty !== undefined && row.outputQty !== null
      ? String(row.outputQty)
      : "0";

  return {
    id: row.id,
    jcNo: row.jcNo ?? "",
    date: typeof row.date === "string" ? row.date.slice(0, 10) : "",
    locationId: row.locationId ?? row.location?.id ?? "",
    locationCode: row.locationCode ?? row.location?.code,
    locationName: row.locationName ?? row.location?.name,
    outputItemId: row.outputItemId ?? row.outputItem?.id ?? "",
    outputItemCode:
      row.outputItemCode ??
      row.outputItem?.itemCode ??
      row.outputItem?.code,
    outputItemName:
      row.outputItemName ??
      row.outputItem?.itemName ??
      row.outputItem?.name,
    outputUom: row.outputUom ?? row.outputItem?.uom,
    outputQty: Number(outputQtyStr),
    outputQtyStr,
    inputs,
    lines: inputs,
    note: row.note ?? undefined,
    status: normalizeDocStatus(row.status),
    createdAt: row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updatedAt,
  };
};

const buildProductionBody = (req: ProductionPreviewRequest) => {
  const trimmedNote = req.note?.trim();

  return {
    jcNo: req.jcNo.trim(),
    locationId: req.locationId,
    date: req.date,
    outputItemId: req.outputItemId,
    outputQty: req.outputQty.trim(),
    ...(trimmedNote ? { note: trimmedNote } : {}),
    lines: req.lines.map((line) => ({
      itemId: line.itemId,
      qtyPerUnit: line.qtyPerUnit.trim(),
    })),
  };
};

export function useProductions() {
  const storeProductions = useInventoryStore((s) => s.productions);

  return useQuery<Production[]>({
    queryKey: queryKeys.productions,
    queryFn: async () => {
      if (!isApiConnected) return storeProductions;

      const res = await api.get(API_ENDPOINTS.productions.BASE, {
        params: { limit: 100 },
      });

      return unwrapList<any>(res.data).map(normalizeProduction);
    },
    initialData: isApiConnected ? undefined : storeProductions,
  });
}

export function useProductionsPage(query: ProductionsPageQuery, enabled = true) {
  const storeProductions = useInventoryStore((s) => s.productions);

  return useQuery<Page<Production>>({
    queryKey: [...queryKeys.productions, "page", query],
    enabled,
    queryFn: async () => {
      if (!isApiConnected) {
        let list = [...storeProductions];

        if (query.status) {
          const want = query.status === "CANCELLED" ? "cancelled" : "active";

          list = list.filter((p) => p.status === want);
        }

        if (query.locationId) {
          list = list.filter((p) => p.locationId === query.locationId);
        }

        if (query.outputItemId) {
          list = list.filter((p) => p.outputItemId === query.outputItemId);
        }

        if (query.from) list = list.filter((p) => p.date >= query.from!);
        if (query.to) list = list.filter((p) => p.date <= query.to!);
        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter((p) => p.jcNo.toLowerCase().includes(q));
        }

        const sortBy = query.sortBy ?? "createdAt";
        const dir = query.sortOrder === "asc" ? 1 : -1;

        list.sort((a, b) => {
          const getVal = (p: Production) => {
            if (sortBy === "jcNo") return p.jcNo;
            if (sortBy === "date") return p.date;
            if (sortBy === "status") return p.status;

            return p.createdAt;
          };

          return String(getVal(a)).localeCompare(String(getVal(b))) * dir;
        });

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.from) params.from = query.from;
      if (query.to) params.to = query.to;
      if (query.locationId) params.locationId = query.locationId;
      if (query.outputItemId) params.outputItemId = query.outputItemId;
      if (query.status) params.status = query.status;

      const res = await api.get(API_ENDPOINTS.productions.BASE, { params });
      const data = unwrap<Page<any>>(res.data);
      const rawItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];

      return {
        items: rawItems.map(normalizeProduction),
        total: data?.total ?? rawItems.length,
        page: data?.page ?? (query.page ?? 1),
        limit: data?.limit ?? (query.limit ?? 20),
        totalPages: data?.totalPages ?? 1,
      };
    },
  });
}

export function useProduction(id?: string) {
  const storeProductions = useInventoryStore((s) => s.productions);

  return useQuery<Production | null>({
    queryKey: queryKeys.productionDetail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null;

      if (!isApiConnected) {
        return storeProductions.find((p) => p.id === id) ?? null;
      }

      const res = await api.get(API_ENDPOINTS.productions.BY_ID(id));

      return normalizeProduction(unwrap<any>(res.data));
    },
  });
}

export function usePreviewProduction() {
  const storeItems = useInventoryStore((s) => s.items);
  const storeStock = useInventoryStore((s) => s.stock);

  return useMutation<ProductionPreviewResponse, any, ProductionPreviewRequest>({
    mutationFn: async (req) => {
      if (!isApiConnected) {
        const outItem = storeItems.find((i) => i.id === req.outputItemId);
        const outQty = Number(req.outputQty);
        const lines = req.lines.map((l) => {
          const item = storeItems.find((i) => i.id === l.itemId);
          const qpu = Number(l.qtyPerUnit);
          const total = qpu * outQty;
          const avail =
            storeStock.find(
              (s) => s.itemId === l.itemId && s.locationId === req.locationId
            )?.qty ?? 0;
          const sufficient = avail >= total;

          return {
            itemId: l.itemId,
            itemCode: item?.code || "",
            itemName: item?.name || "",
            uom: item?.uom || "",
            qtyPerUnit: l.qtyPerUnit,
            totalQty: String(total),
            available: String(avail),
            sufficient,
            shortBy: sufficient ? "0" : String(total - avail),
          };
        });

        return {
          output: {
            itemId: req.outputItemId,
            itemCode: outItem?.code || "",
            itemName: outItem?.name || "",
            uom: outItem?.uom || "",
            qty: req.outputQty,
          },
          lines,
          canProduce: lines.every((l) => l.sufficient),
        };
      }

      const body = buildProductionBody(req);
      const res = await api.post(API_ENDPOINTS.productions.PREVIEW, body);
      const data = unwrap<ProductionPreviewResponse>(res.data);

      return data;
    },
  });
}

export function useCreateProduction() {
  const qc = useQueryClient();
  const createProduction = useInventoryStore((s) => s.createProduction);

  return useMutation({
    mutationFn: async (data: ProductionPreviewRequest) => {
      if (!isApiConnected) {
        return createProduction({
          jcNo: data.jcNo,
          locationId: data.locationId,
          date: data.date,
          outputItemId: data.outputItemId,
          outputQty: Number(data.outputQty),
          note: data.note,
          inputs: data.lines.map((l) => ({
            itemId: l.itemId,
            qtyPerUnit: Number(l.qtyPerUnit),
            totalQty: Number(l.qtyPerUnit) * Number(data.outputQty),
          })),
        });
      }

      const body = buildProductionBody(data);
      const res = await api.post(API_ENDPOINTS.productions.BASE, body);

      return normalizeProduction(unwrap<any>(res.data));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.productions });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Production job card saved.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Production failed.");
      }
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
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.productions });
      qc.invalidateQueries({ queryKey: queryKeys.productionDetail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.stock });
      qc.invalidateQueries({ queryKey: queryKeys.movements });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("Production cancelled and stock restored.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Cannot cancel production.");
      }
    },
  });
}
