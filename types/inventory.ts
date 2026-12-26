import type {
  ConversionDirection as ApiConversionDirection,
  DocStatus,
  MovementType,
  PageQuery,
  Uom,
} from "@/types/common";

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
  itemCode?: string;
  name: string;
  itemName?: string;
  chemicalId: string;
  chemicalName?: string;
  brandId: string | null;
  brandName?: string;
  uom: Uom | string;
  packSize: number | null;
  packUnit: string | null;
  packSizeUom?: Uom | null;
  isLoose: boolean;
  canConvertToLoose?: boolean;
  looseEquivalent: number | null; // e.g., 1 drum = 200 loose L/kg
  reorderLevel?: number | null;
  isActive?: boolean;
  status: EntityStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ItemsPageQuery extends PageQuery {
  chemicalId?: string;
  brandId?: string;
  uom?: Uom;
  isLoose?: boolean;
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
  itemCode?: string;
  itemName?: string;
  uom?: string;
  chemicalId?: string;
  locationId: string;
  locationCode?: string;
  locationName?: string;
  qty: number;
  qtyStr?: string;
  updatedAt?: string;
}

export interface StockPageQuery extends PageQuery {
  itemId?: string;
  locationId?: string;
}

export interface StockMovement {
  id: string;
  date: string;
  type: MovementType | "CANCEL";
  referenceNo: string;
  referenceId: string;
  refType?: string;
  refId?: string;
  userId?: string;
  itemId: string;
  itemCode?: string;
  itemName?: string;
  uom?: string;
  locationId: string;
  locationCode?: string;
  qtyChange: number; // positive or negative
  qtyChangeStr?: string;
  balanceAfter: number;
  balanceAfterStr?: string;
  note?: string;
  createdAt: string;
}

export interface MovementsPageQuery extends PageQuery {
  itemId?: string;
  locationId?: string;
  type?: MovementType;
}

export interface DashboardSummary {
  totals: {
    activeItems: number;
    activeLocations: number;
    activeSuppliers: number;
    activeCustomers: number;
  };
  stockByLocation: Array<{
    locationId: string;
    code: string;
    name: string;
    itemsInStock: number;
  }>;
  documentsLast30Days: {
    purchases: number;
    sales: number;
    transfers: number;
    conversions: number;
    productions: number;
  };
  recentMovements: Array<{
    id: string;
    itemCode: string;
    itemName: string;
    locationCode: string;
    qtyChange: string;
    balanceAfter: string;
    type: string;
    date: string;
    createdAt: string;
  }>;
  lowStocks?: Array<{
    itemId: string;
    itemCode: string;
    itemName: string;
    uom: string;
    isLoose: boolean;
    totalQty: string;
    threshold: string;
  }>;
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
  invNo?: string;
  date: string;
  supplierId: string;
  supplierCode?: string;
  supplierName?: string;
  locationId: string;
  locationCode?: string;
  locationName?: string;
  items: TransactionLineItem[];
  lines?: TransactionLineItem[];
  lineCount?: number;
  note?: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface PurchasesPageQuery extends PageQuery {
  supplierId?: string;
  locationId?: string;
  status?: DocStatus;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  invNo?: string;
  date: string;
  customerId: string;
  customerCode?: string;
  customerName?: string;
  locationId: string;
  locationCode?: string;
  locationName?: string;
  items: TransactionLineItem[];
  lines?: TransactionLineItem[];
  lineCount?: number;
  note?: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface SalesPageQuery extends PageQuery {
  customerId?: string;
  locationId?: string;
  status?: DocStatus;
}

export interface Transfer {
  id: string;
  transferNo: string;
  date: string;
  fromLocationId: string;
  fromLocationCode?: string;
  fromLocationName?: string;
  toLocationId: string;
  toLocationCode?: string;
  toLocationName?: string;
  items: TransactionLineItem[];
  lines?: TransactionLineItem[];
  lineCount?: number;
  note?: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface TransfersPageQuery extends PageQuery {
  fromLocationId?: string;
  toLocationId?: string;
  status?: DocStatus;
}

export interface ConversionPreviewRequest {
  locationId: string;
  date?: string;
  direction: ConversionDirection;
  fromItemId: string;
  toItemId: string;
  qty: number;
  fromQty?: string;
  note?: string;
}

export interface ConversionPreviewItemSummary {
  id: string;
  itemCode: string;
  itemName: string;
  uom: string;
}

export interface ConversionPreviewStock {
  available: string;
  required: string;
  sufficient: boolean;
}

export interface ConversionPreviewResponse {
  valid: boolean;
  error?: string;
  summaryText: string;
  direction?: ApiConversionDirection | ConversionDirection;
  fromItem?: ConversionPreviewItemSummary;
  toItem?: ConversionPreviewItemSummary;
  fromQty: number | string;
  toQty: number | string;
  factorUsed?: string;
  stock?: ConversionPreviewStock;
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
  locationCode?: string;
  locationName?: string;
  direction: ConversionDirection;
  fromItemId: string;
  fromItemCode?: string;
  fromItemName?: string;
  fromUom?: string;
  toItemId: string;
  toItemCode?: string;
  toItemName?: string;
  toUom?: string;
  fromQty: number;
  toQty: number;
  fromQtyStr?: string;
  toQtyStr?: string;
  factorUsed?: string;
  note?: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ConversionsPageQuery extends PageQuery {
  locationId?: string;
  direction?: ApiConversionDirection;
  status?: DocStatus;
}

export interface ProductionInputLine {
  id?: string;
  itemId: string;
  itemCode?: string;
  itemName?: string;
  uom?: string;
  qtyPerUnit: number;
  totalQty: number;
  qtyPerUnitStr?: string;
  totalQtyStr?: string;
}

export interface ProductionPreviewRequest {
  jcNo: string;
  locationId: string;
  date: string;
  outputItemId: string;
  outputQty: string;
  note?: string;
  lines: Array<{ itemId: string; qtyPerUnit: string }>;
}

export interface ProductionPreviewLine {
  itemId: string;
  itemCode: string;
  itemName: string;
  uom: string;
  qtyPerUnit: string;
  totalQty: string;
  available: string;
  sufficient: boolean;
  shortBy: string;
}

export interface ProductionPreviewResponse {
  output: {
    itemId: string;
    itemCode: string;
    itemName: string;
    uom: string;
    qty: string;
  };
  lines: ProductionPreviewLine[];
  canProduce: boolean;
}

export interface Production {
  id: string;
  jcNo: string;
  date: string;
  locationId: string;
  locationCode?: string;
  locationName?: string;
  outputItemId: string;
  outputItemCode?: string;
  outputItemName?: string;
  outputUom?: string;
  outputQty: number;
  outputQtyStr?: string;
  inputs: ProductionInputLine[];
  lines?: ProductionInputLine[];
  note?: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductionsPageQuery extends PageQuery {
  locationId?: string;
  outputItemId?: string;
  status?: DocStatus;
}
