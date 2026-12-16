// =============================================
// Heighta Chemical Inventory Domain Types
// =============================================

export type RecordStatus = "active" | "inactive" | "cancelled";
export type EntityStatus = "active" | "inactive";
export type DocumentStatus = "active" | "cancelled";

export type ConversionDirection = "pack_to_loose" | "loose_to_pack";

export interface Location {
  id: string;
  code: string;
  name: string;
  address?: string;
  status: EntityStatus;
  createdAt: string;
}

export interface Brand {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface Chemical {
  id: string;
  name: string;
  casNo?: string;
  description?: string;
  createdAt: string;
}

export interface Item {
  id: string;
  code: string;
  name: string;
  chemicalId: string;
  chemicalName?: string;
  brandId: string | null;
  brandName?: string;
  uom: "L" | "KG" | "DRUM" | "PACK" | "UNIT" | string;
  packSize: number | null;
  packUnit: string | null;
  isLoose: boolean;
  canConvertToLoose?: boolean;
  looseEquivalent: number | null; // e.g., 1 drum = 200 loose L/kg
  reorderLevel?: number | null;
  status: EntityStatus;
  createdAt: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  address: string;
  contactNo: string;
  email: string;
  status: EntityStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  address: string;
  contactNo: string;
  email: string;
  status: EntityStatus;
  createdAt: string;
}

export interface StockBalance {
  itemId: string;
  locationId: string;
  qty: number;
}

export interface StockMovement {
  id: string;
  date: string;
  type: "PURCHASE" | "SALE" | "TRANSFER_IN" | "TRANSFER_OUT" | "CONVERT_IN" | "CONVERT_OUT" | "PRODUCTION_IN" | "PRODUCTION_OUT" | "CANCEL";
  referenceNo: string;
  referenceId: string;
  itemId: string;
  locationId: string;
  qtyChange: number; // positive or negative
  balanceAfter: number;
  note?: string;
  createdAt: string;
}

export interface TransactionLineItem {
  id?: string;
  itemId: string;
  itemCode?: string;
  itemName?: string;
  uom?: string;
  qty: number;
  note?: string;
}

export interface Purchase {
  id: string;
  invoiceNo: string;
  date: string;
  supplierId: string;
  supplierName?: string;
  locationId: string;
  locationName?: string;
  items: TransactionLineItem[];
  note?: string;
  status: DocumentStatus;
  createdAt: string;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  date: string;
  customerId: string;
  customerName?: string;
  locationId: string;
  locationName?: string;
  items: TransactionLineItem[];
  note?: string;
  status: DocumentStatus;
  createdAt: string;
}

export interface Transfer {
  id: string;
  transferNo: string;
  date: string;
  fromLocationId: string;
  fromLocationName?: string;
  toLocationId: string;
  toLocationName?: string;
  items: TransactionLineItem[];
  note?: string;
  status: DocumentStatus;
  createdAt: string;
}

export interface ConversionPreviewRequest {
  locationId: string;
  direction: ConversionDirection;
  fromItemId: string;
  toItemId: string;
  qty: number;
}

export interface ConversionPreviewResponse {
  valid: boolean;
  error?: string;
  summaryText: string;
  fromQty: number;
  toQty: number;
  fromStockBefore: number;
  fromStockAfter: number;
  toStockBefore: number;
  toStockAfter: number;
}

export interface Conversion {
  id: string;
  conversionNo: string;
  date: string;
  locationId: string;
  locationName?: string;
  direction: ConversionDirection;
  fromItemId: string;
  fromItemName?: string;
  fromUom?: string;
  toItemId: string;
  toItemName?: string;
  toUom?: string;
  fromQty: number;
  toQty: number;
  note?: string;
  status: DocumentStatus;
  createdAt: string;
}

export interface ProductionInputLine {
  id?: string;
  itemId: string;
  itemCode?: string;
  itemName?: string;
  uom?: string;
  qtyPerUnit: number;
  totalQty: number;
}

export interface Production {
  id: string;
  jcNo: string;
  date: string;
  locationId: string;
  locationName?: string;
  outputItemId: string;
  outputItemName?: string;
  outputUom?: string;
  outputQty: number;
  inputs: ProductionInputLine[];
  note?: string;
  status: DocumentStatus;
  createdAt: string;
}
