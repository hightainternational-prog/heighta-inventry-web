export type CommonResponseDataType<T = null> = {
  status: "SUCCESS" | "FAIL" | "success" | "failed";
  message: string | null;
  data: T;
};

export interface ApiEnvelope<T = unknown> {
  status: "success" | "failed";
  message: string;
  data: T;
}

export interface ApiError {
  status: number;
  message: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PageQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  isActive?: boolean;
  from?: string;
  to?: string;
}

export type Uom = "KG" | "L" | "UNIT" | "PACK" | "DRUM";
export type DocStatus = "ACTIVE" | "CANCELLED";
export type ConversionDirection = "PACK_TO_LOOSE" | "LOOSE_TO_PACK";
export type MovementType =
  | "PURCHASE"
  | "SALE"
  | "TRANSFER_IN"
  | "TRANSFER_OUT"
  | "CONVERT_IN"
  | "CONVERT_OUT"
  | "PRODUCTION_IN"
  | "PRODUCTION_OUT"
  | "REVERSAL";
