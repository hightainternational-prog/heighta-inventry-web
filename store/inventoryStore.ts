import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  SEED_BRANDS,
  SEED_CHEMICALS,
  SEED_CONVERSIONS,
  SEED_CUSTOMERS,
  SEED_ITEMS,
  SEED_LOCATIONS,
  SEED_MOVEMENTS,
  SEED_PRODUCTIONS,
  SEED_PURCHASES,
  SEED_SALES,
  SEED_STOCK,
  SEED_SUPPLIERS,
  SEED_TRANSFERS,
} from "@/data/seedInventory";
import {
  normalizeItemPayload,
  validateItemQuantity,
} from "@/types/dto/item.dto";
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

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function adjustStock(
  balances: StockBalance[],
  itemId: string,
  locationId: string,
  delta: number
): { nextBalances: StockBalance[]; balanceAfter: number } {
  const idx = balances.findIndex(
    (b) => b.itemId === itemId && b.locationId === locationId
  );

  if (idx === -1) {
    const balanceAfter = Number(Math.max(0, delta).toFixed(3));

    return {
      nextBalances: [...balances, { itemId, locationId, qty: balanceAfter }],
      balanceAfter,
    };
  }

  const current = balances[idx].qty;
  const balanceAfter = Number((current + delta).toFixed(3));
  const nextBalances = balances.map((b, i) =>
    i === idx ? { ...b, qty: balanceAfter } : b
  );

  return { nextBalances, balanceAfter };
}

function getStockFromList(
  balances: StockBalance[],
  itemId: string,
  locationId: string
): number {
  return (
    balances.find((b) => b.itemId === itemId && b.locationId === locationId)?.qty ?? 0
  );
}

export interface InventoryStoreState {
  locations: Location[];
  brands: Brand[];
  chemicals: Chemical[];
  items: Item[];
  suppliers: Supplier[];
  customers: Customer[];
  stock: StockBalance[];
  movements: StockMovement[];
  purchases: Purchase[];
  sales: Sale[];
  transfers: Transfer[];
  conversions: Conversion[];
  productions: Production[];

  getAvailableStock: (itemId: string, locationId: string) => number;
  getItemTotalStock: (itemId: string) => number;

  // Locations
  saveLocation: (data: Omit<Location, "id" | "createdAt"> & { id?: string }) => Location;
  toggleLocationStatus: (id: string, status: EntityStatus) => void;

  // Brands
  saveBrand: (data: Omit<Brand, "id" | "createdAt"> & { id?: string }) => Brand;
  deleteBrand: (id: string) => void;

  // Chemicals
  saveChemical: (data: Omit<Chemical, "id" | "createdAt"> & { id?: string }) => Chemical;
  deleteChemical: (id: string) => void;

  // Items
  saveItem: (data: Omit<Item, "id" | "createdAt"> & { id?: string }) => Item;
  toggleItemStatus: (id: string, status: EntityStatus) => void;

  // Suppliers
  saveSupplier: (data: Omit<Supplier, "id" | "createdAt"> & { id?: string }) => Supplier;
  toggleSupplierStatus: (id: string, status: EntityStatus) => void;

  // Customers
  saveCustomer: (data: Omit<Customer, "id" | "createdAt"> & { id?: string }) => Customer;
  toggleCustomerStatus: (id: string, status: EntityStatus) => void;

  // Purchases
  createPurchase: (data: Omit<Purchase, "id" | "status" | "createdAt">) => Purchase;
  cancelPurchase: (id: string) => void;

  // Sales
  createSale: (data: Omit<Sale, "id" | "status" | "createdAt">) => Sale;
  cancelSale: (id: string) => void;

  // Transfers
  createTransfer: (data: Omit<Transfer, "id" | "status" | "createdAt" | "transferNo"> & { transferNo?: string }) => Transfer;
  cancelTransfer: (id: string) => void;

  // Conversions
  previewConversion: (req: ConversionPreviewRequest) => ConversionPreviewResponse;
  createConversion: (data: ConversionPreviewRequest & { date: string; note?: string }) => Conversion;
  cancelConversion: (id: string) => void;

  // Production (BOM)
  createProduction: (data: Omit<Production, "id" | "status" | "createdAt">) => Production;
  cancelProduction: (id: string) => void;

  resetDemoData: () => void;
}

export const useInventoryStore = create<InventoryStoreState>()(
  persist(
    (set, get) => ({
      locations: SEED_LOCATIONS,
      brands: SEED_BRANDS,
      chemicals: SEED_CHEMICALS,
      items: SEED_ITEMS,
      suppliers: SEED_SUPPLIERS,
      customers: SEED_CUSTOMERS,
      stock: SEED_STOCK,
      movements: SEED_MOVEMENTS,
      purchases: SEED_PURCHASES,
      sales: SEED_SALES,
      transfers: SEED_TRANSFERS,
      conversions: SEED_CONVERSIONS,
      productions: SEED_PRODUCTIONS,

      getAvailableStock: (itemId, locationId) =>
        getStockFromList(get().stock, itemId, locationId),

      getItemTotalStock: (itemId) =>
        get()
          .stock.filter((b) => b.itemId === itemId)
          .reduce((sum, b) => sum + b.qty, 0),

      saveLocation: (data) => {
        if (data.id) {
          let updated!: Location;

          set((s) => ({
            locations: s.locations.map((loc) => {
              if (loc.id === data.id) {
                updated = { ...loc, ...data, id: loc.id };

                return updated;
              }

              return loc;
            }),
          }));

          return updated;
        }

        const created: Location = {
          id: makeId("loc"),
          code: data.code.trim(),
          name: data.name.trim(),
          address: data.address?.trim(),
          status: data.status ?? "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ locations: [created, ...s.locations] }));

        return created;
      },

      toggleLocationStatus: (id, status) =>
        set((s) => ({
          locations: s.locations.map((l) => (l.id === id ? { ...l, status } : l)),
        })),

      saveBrand: (data) => {
        if (data.id) {
          let updated!: Brand;

          set((s) => ({
            brands: s.brands.map((b) => {
              if (b.id === data.id) {
                updated = { ...b, ...data, id: b.id };

                return updated;
              }

              return b;
            }),
          }));

          return updated;
        }

        const created: Brand = {
          id: makeId("br"),
          name: data.name.trim(),
          description: data.description?.trim(),
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ brands: [created, ...s.brands] }));

        return created;
      },

      deleteBrand: (id) => {
        const used = get().items.some((i) => i.brandId === id);

        if (used) {
          throw new Error("Cannot delete brand: it is used by existing items.");
        }

        set((s) => ({ brands: s.brands.filter((b) => b.id !== id) }));
      },

      saveChemical: (data) => {
        if (data.id) {
          let updated!: Chemical;

          set((s) => ({
            chemicals: s.chemicals.map((c) => {
              if (c.id === data.id) {
                updated = { ...c, ...data, id: c.id };

                return updated;
              }

              return c;
            }),
          }));

          return updated;
        }

        const created: Chemical = {
          id: makeId("ch"),
          name: data.name.trim(),
          casNo: data.casNo?.trim(),
          description: data.description?.trim(),
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ chemicals: [created, ...s.chemicals] }));

        return created;
      },

      deleteChemical: (id) => {
        const used = get().items.some((i) => i.chemicalId === id);

        if (used) {
          throw new Error("Cannot delete chemical: it is linked to existing items.");
        }

        set((s) => ({ chemicals: s.chemicals.filter((c) => c.id !== id) }));
      },

      saveItem: (data) => {
        const clean = normalizeItemPayload({
          code: data.code,
          name: data.name,
          chemicalId: data.chemicalId,
          isLoose: data.isLoose,
          uom: data.uom,
          brandId: data.brandId,
          packSize: data.packSize,
          packUnit: data.packUnit,
          canConvertToLoose:
            data.canConvertToLoose ??
            (!data.isLoose &&
              data.looseEquivalent !== null &&
              data.looseEquivalent !== undefined &&
              data.looseEquivalent > 0),
          looseEquivalent: data.looseEquivalent,
          reorderLevel: data.reorderLevel ?? null,
        });

        if (data.id) {
          let updated!: Item;

          set((s) => ({
            items: s.items.map((item) => {
              if (item.id === data.id) {
                updated = {
                  ...item,
                  ...clean,
                  chemicalId: clean.chemicalId ?? "",
                  id: item.id,
                  status: data.status ?? item.status,
                };

                return updated;
              }

              return item;
            }),
          }));

          return updated;
        }

        const created: Item = {
          id: makeId("itm"),
          ...clean,
          chemicalId: clean.chemicalId ?? "",
          status: data.status ?? "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ items: [created, ...s.items] }));

        return created;
      },

      toggleItemStatus: (id, status) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, status } : i)),
        })),

      saveSupplier: (data) => {
        if (data.id) {
          let updated!: Supplier;

          set((s) => ({
            suppliers: s.suppliers.map((sup) => {
              if (sup.id === data.id) {
                updated = { ...sup, ...data, id: sup.id };

                return updated;
              }

              return sup;
            }),
          }));

          return updated;
        }

        const created: Supplier = {
          id: makeId("sup"),
          code: data.code.trim(),
          name: data.name.trim(),
          address: data.address.trim(),
          contactNo: data.contactNo.trim(),
          email: data.email.trim(),
          status: data.status ?? "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ suppliers: [created, ...s.suppliers] }));

        return created;
      },

      toggleSupplierStatus: (id, status) =>
        set((s) => ({
          suppliers: s.suppliers.map((sup) =>
            sup.id === id ? { ...sup, status } : sup
          ),
        })),

      saveCustomer: (data) => {
        if (data.id) {
          let updated!: Customer;

          set((s) => ({
            customers: s.customers.map((cus) => {
              if (cus.id === data.id) {
                updated = { ...cus, ...data, id: cus.id };

                return updated;
              }

              return cus;
            }),
          }));

          return updated;
        }

        const created: Customer = {
          id: makeId("cus"),
          code: data.code.trim(),
          name: data.name.trim(),
          address: data.address.trim(),
          contactNo: data.contactNo.trim(),
          email: data.email.trim(),
          status: data.status ?? "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ customers: [created, ...s.customers] }));

        return created;
      },

      toggleCustomerStatus: (id, status) =>
        set((s) => ({
          customers: s.customers.map((cus) =>
            cus.id === id ? { ...cus, status } : cus
          ),
        })),

      createPurchase: (data) => {
        const stateSnapshot = get();

        for (const line of data.items) {
          const item = stateSnapshot.items.find((i) => i.id === line.itemId);

          if (!item) throw new Error("Selected item not found.");

          const check = validateItemQuantity(Number(line.qty), item.isLoose);

          if (!check.valid) throw new Error(`${item.name}: ${check.error}`);
        }

        const id = makeId("pur");
        const created: Purchase = {
          ...data,
          id,
          status: "active",
          createdAt: new Date().toISOString(),
        };

        set((state) => {
          let nextStock = [...state.stock];
          const newMovements: StockMovement[] = [];

          data.items.forEach((line) => {
            const { nextBalances, balanceAfter } = adjustStock(
              nextStock,
              line.itemId,
              data.locationId,
              Number(line.qty)
            );

            nextStock = nextBalances;
            newMovements.push({
              id: makeId("mov"),
              date: data.date,
              type: "PURCHASE",
              referenceNo: data.invoiceNo,
              referenceId: id,
              itemId: line.itemId,
              locationId: data.locationId,
              qtyChange: Number(line.qty),
              balanceAfter,
              note: data.note,
              createdAt: new Date().toISOString(),
            });
          });

          return {
            purchases: [created, ...state.purchases],
            stock: nextStock,
            movements: [...newMovements, ...state.movements],
          };
        });

        return created;
      },

      cancelPurchase: (id) => {
        const state = get();
        const target = state.purchases.find((p) => p.id === id);

        if (!target || target.status === "cancelled") return;

        for (const line of target.items) {
          const current = getStockFromList(state.stock, line.itemId, target.locationId);

          if (current < line.qty) {
            throw new Error(
              "Cannot cancel purchase: current stock is lower than purchased quantity."
            );
          }
        }

        set((s) => {
          let nextStock = [...s.stock];
          const cancelMovements: StockMovement[] = [];

          target.items.forEach((line) => {
            const { nextBalances, balanceAfter } = adjustStock(
              nextStock,
              line.itemId,
              target.locationId,
              -Number(line.qty)
            );

            nextStock = nextBalances;
            cancelMovements.push({
              id: makeId("mov"),
              date: new Date().toISOString().slice(0, 10),
              type: "CANCEL",
              referenceNo: `CANCEL-${target.invoiceNo}`,
              referenceId: target.id,
              itemId: line.itemId,
              locationId: target.locationId,
              qtyChange: -Number(line.qty),
              balanceAfter,
              note: "Purchase cancelled",
              createdAt: new Date().toISOString(),
            });
          });

          return {
            purchases: s.purchases.map((p) =>
              p.id === id ? { ...p, status: "cancelled" } : p
            ),
            stock: nextStock,
            movements: [...cancelMovements, ...s.movements],
          };
        });
      },

      createSale: (data) => {
        const state = get();

        for (const line of data.items) {
          const available = getStockFromList(state.stock, line.itemId, data.locationId);
          const item = state.items.find((i) => i.id === line.itemId);

          if (!item) throw new Error("Selected item not found.");

          const check = validateItemQuantity(Number(line.qty), item.isLoose);

          if (!check.valid) throw new Error(`${item.name}: ${check.error}`);

          if (line.qty > available) {
            throw new Error(
              `Insufficient stock for ${item.name} (available: ${available}, requested: ${line.qty}).`
            );
          }
        }

        const id = makeId("sal");
        const created: Sale = {
          ...data,
          id,
          status: "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => {
          let nextStock = [...s.stock];
          const newMovements: StockMovement[] = [];

          data.items.forEach((line) => {
            const { nextBalances, balanceAfter } = adjustStock(
              nextStock,
              line.itemId,
              data.locationId,
              -Number(line.qty)
            );

            nextStock = nextBalances;
            newMovements.push({
              id: makeId("mov"),
              date: data.date,
              type: "SALE",
              referenceNo: data.invoiceNo,
              referenceId: id,
              itemId: line.itemId,
              locationId: data.locationId,
              qtyChange: -Number(line.qty),
              balanceAfter,
              note: data.note,
              createdAt: new Date().toISOString(),
            });
          });

          return {
            sales: [created, ...s.sales],
            stock: nextStock,
            movements: [...newMovements, ...s.movements],
          };
        });

        return created;
      },

      cancelSale: (id) => {
        const state = get();
        const target = state.sales.find((sale) => sale.id === id);

        if (!target || target.status === "cancelled") return;

        set((s) => {
          let nextStock = [...s.stock];
          const cancelMovements: StockMovement[] = [];

          target.items.forEach((line) => {
            const { nextBalances, balanceAfter } = adjustStock(
              nextStock,
              line.itemId,
              target.locationId,
              Number(line.qty)
            );

            nextStock = nextBalances;
            cancelMovements.push({
              id: makeId("mov"),
              date: new Date().toISOString().slice(0, 10),
              type: "CANCEL",
              referenceNo: `CANCEL-${target.invoiceNo}`,
              referenceId: target.id,
              itemId: line.itemId,
              locationId: target.locationId,
              qtyChange: Number(line.qty),
              balanceAfter,
              note: "Sale cancelled",
              createdAt: new Date().toISOString(),
            });
          });

          return {
            sales: s.sales.map((sale) =>
              sale.id === id ? { ...sale, status: "cancelled" } : sale
            ),
            stock: nextStock,
            movements: [...cancelMovements, ...s.movements],
          };
        });
      },

      createTransfer: (data) => {
        if (data.fromLocationId === data.toLocationId) {
          throw new Error("From warehouse and To warehouse cannot be the same.");
        }

        const state = get();

        for (const line of data.items) {
          const available = getStockFromList(
            state.stock,
            line.itemId,
            data.fromLocationId
          );
          const item = state.items.find((i) => i.id === line.itemId);

          if (!item) throw new Error("Selected item not found.");

          const check = validateItemQuantity(Number(line.qty), item.isLoose);

          if (!check.valid) throw new Error(`${item.name}: ${check.error}`);

          if (line.qty > available) {
            throw new Error(
              `Insufficient stock in source warehouse for ${item.name} (available: ${available}).`
            );
          }
        }

        const id = makeId("trf");
        const transferNo =
          data.transferNo?.trim() ||
          `TRF-${new Date().getFullYear()}-${String(state.transfers.length + 1).padStart(3, "0")}`;

        const created: Transfer = {
          ...data,
          id,
          transferNo,
          status: "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => {
          let nextStock = [...s.stock];
          const newMovements: StockMovement[] = [];

          data.items.forEach((line) => {
            const outRes = adjustStock(
              nextStock,
              line.itemId,
              data.fromLocationId,
              -Number(line.qty)
            );

            nextStock = outRes.nextBalances;
            newMovements.push({
              id: makeId("mov"),
              date: data.date,
              type: "TRANSFER_OUT",
              referenceNo: transferNo,
              referenceId: id,
              itemId: line.itemId,
              locationId: data.fromLocationId,
              qtyChange: -Number(line.qty),
              balanceAfter: outRes.balanceAfter,
              note: data.note,
              createdAt: new Date().toISOString(),
            });

            const inRes = adjustStock(
              nextStock,
              line.itemId,
              data.toLocationId,
              Number(line.qty)
            );

            nextStock = inRes.nextBalances;
            newMovements.push({
              id: makeId("mov"),
              date: data.date,
              type: "TRANSFER_IN",
              referenceNo: transferNo,
              referenceId: id,
              itemId: line.itemId,
              locationId: data.toLocationId,
              qtyChange: Number(line.qty),
              balanceAfter: inRes.balanceAfter,
              note: data.note,
              createdAt: new Date().toISOString(),
            });
          });

          return {
            transfers: [created, ...s.transfers],
            stock: nextStock,
            movements: [...newMovements, ...s.movements],
          };
        });

        return created;
      },

      cancelTransfer: (id) => {
        const state = get();
        const target = state.transfers.find((t) => t.id === id);

        if (!target || target.status === "cancelled") return;

        for (const line of target.items) {
          const destAvail = getStockFromList(
            state.stock,
            line.itemId,
            target.toLocationId
          );

          if (destAvail < line.qty) {
            throw new Error(
              "Cannot cancel transfer: destination warehouse no longer has enough stock."
            );
          }
        }

        set((s) => {
          let nextStock = [...s.stock];
          const cancelMovements: StockMovement[] = [];

          target.items.forEach((line) => {
            const destRes = adjustStock(
              nextStock,
              line.itemId,
              target.toLocationId,
              -Number(line.qty)
            );

            nextStock = destRes.nextBalances;
            cancelMovements.push({
              id: makeId("mov"),
              date: new Date().toISOString().slice(0, 10),
              type: "CANCEL",
              referenceNo: `CANCEL-${target.transferNo}`,
              referenceId: target.id,
              itemId: line.itemId,
              locationId: target.toLocationId,
              qtyChange: -Number(line.qty),
              balanceAfter: destRes.balanceAfter,
              note: "Transfer cancelled",
              createdAt: new Date().toISOString(),
            });

            const srcRes = adjustStock(
              nextStock,
              line.itemId,
              target.fromLocationId,
              Number(line.qty)
            );

            nextStock = srcRes.nextBalances;
            cancelMovements.push({
              id: makeId("mov"),
              date: new Date().toISOString().slice(0, 10),
              type: "CANCEL",
              referenceNo: `CANCEL-${target.transferNo}`,
              referenceId: target.id,
              itemId: line.itemId,
              locationId: target.fromLocationId,
              qtyChange: Number(line.qty),
              balanceAfter: srcRes.balanceAfter,
              note: "Transfer cancelled",
              createdAt: new Date().toISOString(),
            });
          });

          return {
            transfers: s.transfers.map((t) =>
              t.id === id ? { ...t, status: "cancelled" } : t
            ),
            stock: nextStock,
            movements: [...cancelMovements, ...s.movements],
          };
        });
      },

      previewConversion: (req) => {
        const state = get();
        const fromItem = state.items.find((i) => i.id === req.fromItemId);
        const toItem = state.items.find((i) => i.id === req.toItemId);

        if (!req.locationId || !fromItem || !toItem) {
          return {
            valid: false,
            error: "Select warehouse, source item, and target item.",
            summaryText: "",
            fromQty: 0,
            toQty: 0,
            fromStockBefore: 0,
            fromStockAfter: 0,
            toStockBefore: 0,
            toStockAfter: 0,
          };
        }

        if (fromItem.chemicalId !== toItem.chemicalId) {
          return {
            valid: false,
            error: "Source and target items must belong to the same chemical.",
            summaryText: "",
            fromQty: 0,
            toQty: 0,
            fromStockBefore: 0,
            fromStockAfter: 0,
            toStockBefore: 0,
            toStockAfter: 0,
          };
        }

        const qty = Number(req.qty);
        const qtyCheck = validateItemQuantity(qty, fromItem.isLoose);

        if (!qtyCheck.valid) {
          return {
            valid: false,
            error: qtyCheck.error,
            summaryText: "",
            fromQty: 0,
            toQty: 0,
            fromStockBefore: getStockFromList(state.stock, fromItem.id, req.locationId),
            fromStockAfter: getStockFromList(state.stock, fromItem.id, req.locationId),
            toStockBefore: getStockFromList(state.stock, toItem.id, req.locationId),
            toStockAfter: getStockFromList(state.stock, toItem.id, req.locationId),
          };
        }

        const fromStockBefore = getStockFromList(state.stock, fromItem.id, req.locationId);
        const toStockBefore = getStockFromList(state.stock, toItem.id, req.locationId);

        if (req.direction === "pack_to_loose") {
          if (fromItem.isLoose || !toItem.isLoose) {
            return {
              valid: false,
              error: "Pack -> Loose requires a packed source item and a loose target item.",
              summaryText: "",
              fromQty: qty,
              toQty: 0,
              fromStockBefore,
              fromStockAfter: fromStockBefore,
              toStockBefore,
              toStockAfter: toStockBefore,
            };
          }

          const factor = fromItem.looseEquivalent || 0;

          if (factor <= 0) {
            return {
              valid: false,
              error: `Packed item "${fromItem.name}" has no loose equivalent configured.`,
              summaryText: "",
              fromQty: qty,
              toQty: 0,
              fromStockBefore,
              fromStockAfter: fromStockBefore,
              toStockBefore,
              toStockAfter: toStockBefore,
            };
          }

          const toQty = Number((qty * factor).toFixed(4));
          const fromStockAfter = Number((fromStockBefore - qty).toFixed(4));
          const toStockAfter = Number((toStockBefore + toQty).toFixed(4));
          const summaryText = `${qty} ${fromItem.uom}${qty > 1 && !fromItem.uom.endsWith("s") ? "s" : ""} ${fromItem.name} -> ${toQty} ${toItem.uom} ${toItem.name}`;

          if (qty > fromStockBefore) {
            return {
              valid: false,
              error: `Insufficient ${fromItem.name} stock (available: ${fromStockBefore} ${fromItem.uom}).`,
              summaryText,
              fromQty: qty,
              toQty,
              fromStockBefore,
              fromStockAfter,
              toStockBefore,
              toStockAfter,
            };
          }

          return {
            valid: true,
            summaryText,
            fromQty: qty,
            toQty,
            fromStockBefore,
            fromStockAfter,
            toStockBefore,
            toStockAfter,
          };
        } else {
          if (!fromItem.isLoose || toItem.isLoose) {
            return {
              valid: false,
              error: "Loose -> Pack requires a loose source item and a packed target item.",
              summaryText: "",
              fromQty: qty,
              toQty: 0,
              fromStockBefore,
              fromStockAfter: fromStockBefore,
              toStockBefore,
              toStockAfter: toStockBefore,
            };
          }

          const factor = toItem.looseEquivalent || 0;

          if (factor <= 0) {
            return {
              valid: false,
              error: `Target packed item "${toItem.name}" has no loose equivalent configured.`,
              summaryText: "",
              fromQty: qty,
              toQty: 0,
              fromStockBefore,
              fromStockAfter: fromStockBefore,
              toStockBefore,
              toStockAfter: toStockBefore,
            };
          }

          const toQty = Number((qty / factor).toFixed(4));
          const fromStockAfter = Number((fromStockBefore - qty).toFixed(4));
          const toStockAfter = Number((toStockBefore + toQty).toFixed(4));
          const summaryText = `${qty} ${fromItem.uom} ${fromItem.name} -> ${toQty} ${toItem.uom}${toQty > 1 && !toItem.uom.endsWith("s") ? "s" : ""} ${toItem.name}`;

          if (!Number.isInteger(toQty)) {
            return {
              valid: false,
              error: `Quantity ${qty} ${fromItem.uom} does not divide evenly into whole ${toItem.uom}s (1 ${toItem.uom} = ${factor} ${fromItem.uom}).`,
              summaryText,
              fromQty: qty,
              toQty,
              fromStockBefore,
              fromStockAfter,
              toStockBefore,
              toStockAfter,
            };
          }

          if (qty > fromStockBefore) {
            return {
              valid: false,
              error: `Insufficient ${fromItem.name} stock (available: ${fromStockBefore} ${fromItem.uom}).`,
              summaryText,
              fromQty: qty,
              toQty,
              fromStockBefore,
              fromStockAfter,
              toStockBefore,
              toStockAfter,
            };
          }

          return {
            valid: true,
            summaryText,
            fromQty: qty,
            toQty,
            fromStockBefore,
            fromStockAfter,
            toStockBefore,
            toStockAfter,
          };
        }
      },

      createConversion: (data) => {
        const preview = get().previewConversion(data);

        if (!preview.valid) {
          throw new Error(preview.error || "Invalid conversion.");
        }

        const state = get();
        const id = makeId("cnv");
        const conversionNo = `CNV-${new Date().getFullYear()}-${String(state.conversions.length + 1).padStart(3, "0")}`;
        const fromQtyNum = Number(preview.fromQty);
        const toQtyNum = Number(preview.toQty);

        const created: Conversion = {
          id,
          conversionNo,
          date: data.date,
          locationId: data.locationId,
          direction: data.direction,
          fromItemId: data.fromItemId,
          toItemId: data.toItemId,
          fromQty: fromQtyNum,
          toQty: toQtyNum,
          note: data.note,
          status: "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => {
          const outRes = adjustStock(
            s.stock,
            data.fromItemId,
            data.locationId,
            -fromQtyNum
          );
          const inRes = adjustStock(
            outRes.nextBalances,
            data.toItemId,
            data.locationId,
            toQtyNum
          );

          const outMov: StockMovement = {
            id: makeId("mov"),
            date: data.date,
            type: "CONVERT_OUT",
            referenceNo: conversionNo,
            referenceId: id,
            itemId: data.fromItemId,
            locationId: data.locationId,
            qtyChange: -fromQtyNum,
            balanceAfter: outRes.balanceAfter,
            note: preview.summaryText,
            createdAt: new Date().toISOString(),
          };

          const inMov: StockMovement = {
            id: makeId("mov"),
            date: data.date,
            type: "CONVERT_IN",
            referenceNo: conversionNo,
            referenceId: id,
            itemId: data.toItemId,
            locationId: data.locationId,
            qtyChange: toQtyNum,
            balanceAfter: inRes.balanceAfter,
            note: preview.summaryText,
            createdAt: new Date().toISOString(),
          };

          return {
            conversions: [created, ...s.conversions],
            stock: inRes.nextBalances,
            movements: [inMov, outMov, ...s.movements],
          };
        });

        return created;
      },

      cancelConversion: (id) => {
        const state = get();
        const target = state.conversions.find((c) => c.id === id);

        if (!target || target.status === "cancelled") return;

        const targetAvail = getStockFromList(
          state.stock,
          target.toItemId,
          target.locationId
        );

        if (targetAvail < target.toQty) {
          throw new Error(
            "Cannot cancel conversion: converted target stock has already been used."
          );
        }

        set((s) => {
          const revOut = adjustStock(
            s.stock,
            target.toItemId,
            target.locationId,
            -target.toQty
          );
          const revIn = adjustStock(
            revOut.nextBalances,
            target.fromItemId,
            target.locationId,
            target.fromQty
          );

          const mov1: StockMovement = {
            id: makeId("mov"),
            date: new Date().toISOString().slice(0, 10),
            type: "CANCEL",
            referenceNo: `CANCEL-${target.conversionNo}`,
            referenceId: target.id,
            itemId: target.toItemId,
            locationId: target.locationId,
            qtyChange: -target.toQty,
            balanceAfter: revOut.balanceAfter,
            note: "Conversion cancelled",
            createdAt: new Date().toISOString(),
          };

          const mov2: StockMovement = {
            id: makeId("mov"),
            date: new Date().toISOString().slice(0, 10),
            type: "CANCEL",
            referenceNo: `CANCEL-${target.conversionNo}`,
            referenceId: target.id,
            itemId: target.fromItemId,
            locationId: target.locationId,
            qtyChange: target.fromQty,
            balanceAfter: revIn.balanceAfter,
            note: "Conversion cancelled",
            createdAt: new Date().toISOString(),
          };

          return {
            conversions: s.conversions.map((c) =>
              c.id === id ? { ...c, status: "cancelled" } : c
            ),
            stock: revIn.nextBalances,
            movements: [mov2, mov1, ...s.movements],
          };
        });
      },

      createProduction: (data) => {
        const state = get();

        for (const row of data.inputs) {
          const item = state.items.find((i) => i.id === row.itemId);

          if (!item?.isLoose) {
            throw new Error(`Input "${item?.name || row.itemId}" must be a loose item.`);
          }

          const qtyCheck = validateItemQuantity(Number(row.totalQty), true);

          if (!qtyCheck.valid) {
            throw new Error(`${item.name}: ${qtyCheck.error}`);
          }

          const avail = getStockFromList(state.stock, row.itemId, data.locationId);

          if (row.totalQty > avail) {
            throw new Error(
              `Not enough loose stock for ${item.name} (available: ${avail}, required: ${row.totalQty}). Convert first.`
            );
          }
        }

        const id = makeId("prd");
        const created: Production = {
          ...data,
          id,
          status: "active",
          createdAt: new Date().toISOString(),
        };

        set((s) => {
          let nextStock = [...s.stock];
          const newMovements: StockMovement[] = [];

          data.inputs.forEach((row) => {
            const res = adjustStock(
              nextStock,
              row.itemId,
              data.locationId,
              -Number(row.totalQty)
            );

            nextStock = res.nextBalances;
            newMovements.push({
              id: makeId("mov"),
              date: data.date,
              type: "PRODUCTION_OUT",
              referenceNo: data.jcNo,
              referenceId: id,
              itemId: row.itemId,
              locationId: data.locationId,
              qtyChange: -Number(row.totalQty),
              balanceAfter: res.balanceAfter,
              note: `BOM input for ${data.jcNo}`,
              createdAt: new Date().toISOString(),
            });
          });

          const outRes = adjustStock(
            nextStock,
            data.outputItemId,
            data.locationId,
            Number(data.outputQty)
          );

          nextStock = outRes.nextBalances;
          newMovements.push({
            id: makeId("mov"),
            date: data.date,
            type: "PRODUCTION_IN",
            referenceNo: data.jcNo,
            referenceId: id,
            itemId: data.outputItemId,
            locationId: data.locationId,
            qtyChange: Number(data.outputQty),
            balanceAfter: outRes.balanceAfter,
            note: data.note || `Production output ${data.jcNo}`,
            createdAt: new Date().toISOString(),
          });

          return {
            productions: [created, ...s.productions],
            stock: nextStock,
            movements: [...newMovements.reverse(), ...s.movements],
          };
        });

        return created;
      },

      cancelProduction: (id) => {
        const state = get();
        const target = state.productions.find((p) => p.id === id);

        if (!target || target.status === "cancelled") return;

        const outAvail = getStockFromList(
          state.stock,
          target.outputItemId,
          target.locationId
        );

        if (outAvail < target.outputQty) {
          throw new Error(
            "Cannot cancel production: finished output stock is lower than produced quantity."
          );
        }

        set((s) => {
          let nextStock = [...s.stock];
          const cancelMovements: StockMovement[] = [];

          const revOut = adjustStock(
            nextStock,
            target.outputItemId,
            target.locationId,
            -target.outputQty
          );

          nextStock = revOut.nextBalances;
          cancelMovements.push({
            id: makeId("mov"),
            date: new Date().toISOString().slice(0, 10),
            type: "CANCEL",
            referenceNo: `CANCEL-${target.jcNo}`,
            referenceId: target.id,
            itemId: target.outputItemId,
            locationId: target.locationId,
            qtyChange: -target.outputQty,
            balanceAfter: revOut.balanceAfter,
            note: "Production cancelled",
            createdAt: new Date().toISOString(),
          });

          target.inputs.forEach((row) => {
            const revIn = adjustStock(
              nextStock,
              row.itemId,
              target.locationId,
              Number(row.totalQty)
            );

            nextStock = revIn.nextBalances;
            cancelMovements.push({
              id: makeId("mov"),
              date: new Date().toISOString().slice(0, 10),
              type: "CANCEL",
              referenceNo: `CANCEL-${target.jcNo}`,
              referenceId: target.id,
              itemId: row.itemId,
              locationId: target.locationId,
              qtyChange: Number(row.totalQty),
              balanceAfter: revIn.balanceAfter,
              note: "Production cancelled",
              createdAt: new Date().toISOString(),
            });
          });

          return {
            productions: s.productions.map((p) =>
              p.id === id ? { ...p, status: "cancelled" } : p
            ),
            stock: nextStock,
            movements: [...cancelMovements, ...s.movements],
          };
        });
      },

      resetDemoData: () =>
        set({
          locations: SEED_LOCATIONS,
          brands: SEED_BRANDS,
          chemicals: SEED_CHEMICALS,
          items: SEED_ITEMS,
          suppliers: SEED_SUPPLIERS,
          customers: SEED_CUSTOMERS,
          stock: SEED_STOCK,
          movements: SEED_MOVEMENTS,
          purchases: SEED_PURCHASES,
          sales: SEED_SALES,
          transfers: SEED_TRANSFERS,
          conversions: SEED_CONVERSIONS,
          productions: SEED_PRODUCTIONS,
        }),
    }),
    {
      name: "heighta-inventory-demo-store",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
