import { z } from "zod";

export const LOOSE_UOMS = ["L", "KG"] as const;
export const PACKED_UOMS = ["DRUM", "PACK", "UNIT"] as const;
export const ALL_ITEM_UOMS = [...LOOSE_UOMS, ...PACKED_UOMS] as const;

export type LooseUom = (typeof LOOSE_UOMS)[number];
export type PackedUom = (typeof PACKED_UOMS)[number];
export type ItemUom = (typeof ALL_ITEM_UOMS)[number];

const emptyToNull = (val: unknown) => {
  if (val === "" || val === undefined || val === null) return null;

  return val;
};

const optionalPositiveNumber = z.preprocess((val) => {
  if (val === "" || val === undefined || val === null) return null;

  const num = Number(val);

  return Number.isNaN(num) ? val : num;
}, z.number().positive("Must be greater than 0").nullable());

const optionalNonNegativeNumber = z.preprocess((val) => {
  if (val === "" || val === undefined || val === null) return null;

  const num = Number(val);

  return Number.isNaN(num) ? val : num;
}, z.number().min(0, "Must be 0 or greater").nullable());

const optionalString = z.preprocess((val) => {
  if (typeof val === "string") {
    const trimmed = val.trim();

    return trimmed === "" ? null : trimmed;
  }

  return emptyToNull(val);
}, z.string().nullable());

export const itemDtoSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, "Item code is required")
      .max(50, "Item code must be at most 50 characters"),
    name: z
      .string()
      .trim()
      .min(1, "Item name is required")
      .max(200, "Item name must be at most 200 characters"),
    chemicalId: optionalString.optional().default(null),
    isLoose: z.boolean(),
    uom: z.string().trim().min(1, "UOM is required"),
    brandId: optionalString.optional().default(null),
    packSize: optionalPositiveNumber.optional().default(null),
    packUnit: optionalString.optional().default(null),
    canConvertToLoose: z.boolean().optional().default(false),
    looseEquivalent: optionalPositiveNumber.optional().default(null),
    reorderLevel: optionalNonNegativeNumber.optional().default(null),
  })
  .superRefine((data, ctx) => {
    const upperUom = data.uom.toUpperCase();

    if (data.isLoose) {
      if (!(LOOSE_UOMS as readonly string[]).includes(upperUom)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Loose item UOM must be L or KG",
          path: ["uom"],
        });
      }

      if (data.packSize !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pack size must be null for loose items",
          path: ["packSize"],
        });
      }

      if (data.packUnit !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pack size unit must be null for loose items",
          path: ["packUnit"],
        });
      }

      if (data.looseEquivalent !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Loose equivalent is not allowed for loose items",
          path: ["looseEquivalent"],
        });
      }
    } else {
      if (!(PACKED_UOMS as readonly string[]).includes(upperUom)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Packed item UOM must be DRUM, PACK, or UNIT",
          path: ["uom"],
        });
      }

      const hasPackSize = data.packSize !== null;
      const hasPackUnit = Boolean(data.packUnit);

      if (hasPackSize && !hasPackUnit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pack size unit is required when pack size is provided",
          path: ["packUnit"],
        });
      }

      if (!hasPackSize && hasPackUnit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pack size is required when pack size unit is provided",
          path: ["packSize"],
        });
      }

      if (data.packSize !== null) {
        if (data.packSize <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Pack size must be greater than 0",
            path: ["packSize"],
          });
        } else if (countDecimalPlaces(data.packSize) > 3) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Pack size allows at most 3 decimal places",
            path: ["packSize"],
          });
        }
      }

      if (
        data.packUnit &&
        !(ALL_ITEM_UOMS as readonly string[]).includes(data.packUnit.toUpperCase())
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pack size unit must be a valid UOM (KG, L, UNIT, PACK, DRUM)",
          path: ["packUnit"],
        });
      }

      if (data.looseEquivalent !== null) {
        if (data.looseEquivalent <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Loose equivalent must be greater than 0",
            path: ["looseEquivalent"],
          });
        } else if (countDecimalPlaces(data.looseEquivalent) > 3) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Loose equivalent allows at most 3 decimal places",
            path: ["looseEquivalent"],
          });
        }
      }

      if (
        data.canConvertToLoose &&
        (data.looseEquivalent === null || data.looseEquivalent <= 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Loose equivalent is required and must be greater than 0 when convertible to loose",
          path: ["looseEquivalent"],
        });
      }
    }
  });

export type ItemDtoInput = z.input<typeof itemDtoSchema>;
export type ItemDtoOutput = z.output<typeof itemDtoSchema>;

export function normalizeItemPayload(raw: ItemDtoInput): ItemDtoOutput {
  const isLoose = Boolean(raw.isLoose);
  const canConvertToLoose = isLoose ? false : Boolean(raw.canConvertToLoose);

  const normalized: ItemDtoInput = {
    ...raw,
    uom: typeof raw.uom === "string" ? raw.uom.trim().toUpperCase() : raw.uom,
    brandId: raw.brandId ?? null,
    isLoose,
    canConvertToLoose,
    packSize: isLoose ? null : raw.packSize ?? null,
    packUnit: isLoose ? null : raw.packUnit ?? null,
    looseEquivalent: isLoose
      ? null
      : canConvertToLoose
        ? raw.looseEquivalent ?? null
        : null,
    reorderLevel: raw.reorderLevel ?? null,
  };

  return itemDtoSchema.parse(normalized);
}

export function countDecimalPlaces(value: number): number {
  if (!Number.isFinite(value)) return 0;

  const str = value.toString();

  if (str.includes("e-")) {
    const [, exp] = str.split("e-");

    return Number(exp) || 0;
  }

  const dotIdx = str.indexOf(".");

  return dotIdx === -1 ? 0 : str.length - dotIdx - 1;
}

export function validateItemQuantity(
  qty: number,
  isLoose: boolean
): { valid: boolean; error?: string } {
  if (!Number.isFinite(qty) || qty <= 0) {
    return { valid: false, error: "Quantity must be greater than 0." };
  }

  if (isLoose) {
    if (countDecimalPlaces(qty) > 3) {
      return {
        valid: false,
        error: "Loose item quantity allows at most 3 decimal places.",
      };
    }

    return { valid: true };
  }

  if (!Number.isInteger(qty)) {
    return {
      valid: false,
      error: "Packed item quantity must be a whole number.",
    };
  }

  return { valid: true };
}

export function validateTransactionLines(
  rows: { itemId: string; qty: number }[],
  items: { id: string; name: string; isLoose: boolean }[]
): string | null {
  for (const row of rows) {
    const item = items.find((i) => i.id === row.itemId);

    if (!item) return "Selected item not found.";

    const res = validateItemQuantity(Number(row.qty), item.isLoose);

    if (!res.valid) return `${item.name}: ${res.error}`;
  }

  return null;
}
