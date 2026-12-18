import assert from "node:assert/strict";
import test from "node:test";

import {
  itemDtoSchema,
  normalizeItemPayload,
  validateItemQuantity,
} from "../types/dto/item.dto";

test("Is loose = ON: allows L and KG, makes brand optional, clears packed fields to null", () => {
  const validLooseL = normalizeItemPayload({
    code: "METH-LOOSE",
    name: "Methanol Loose",
    chemicalId: "ch-1",
    isLoose: true,
    uom: "L",
    brandId: null,
    packSize: 160,
    packUnit: "kg",
    canConvertToLoose: true,
    looseEquivalent: 200,
  });

  assert.equal(validLooseL.isLoose, true);
  assert.equal(validLooseL.uom, "L");
  assert.equal(validLooseL.brandId, null);
  assert.equal(validLooseL.packSize, null);
  assert.equal(validLooseL.packUnit, null);
  assert.equal(validLooseL.canConvertToLoose, false);
  assert.equal(validLooseL.looseEquivalent, null);

  const validLooseKg = itemDtoSchema.safeParse({
    code: "RESIN-LOOSE",
    name: "Resin Loose",
    chemicalId: "ch-2",
    isLoose: true,
    uom: "KG",
    brandId: null,
    packSize: null,
    packUnit: null,
    looseEquivalent: null,
  });

  assert.equal(validLooseKg.success, true);
});

test("Is loose = ON: rejects packed UOMs (DRUM/PACK/UNIT) and rejects non-null pack fields", () => {
  const invalidUom = itemDtoSchema.safeParse({
    code: "BAD-LOOSE",
    name: "Bad Loose",
    chemicalId: "ch-1",
    isLoose: true,
    uom: "DRUM",
    brandId: null,
    packSize: null,
    packUnit: null,
    looseEquivalent: null,
  });

  assert.equal(invalidUom.success, false);

  const nonNullPack = itemDtoSchema.safeParse({
    code: "BAD-LOOSE-2",
    name: "Bad Loose 2",
    chemicalId: "ch-1",
    isLoose: true,
    uom: "L",
    brandId: null,
    packSize: 20,
    packUnit: "L",
    looseEquivalent: 20,
  });

  assert.equal(nonNullPack.success, false);
});

test("Is loose = OFF: allows DRUM/PACK/UNIT, requires Brand, Pack Size, and Unit", () => {
  const validPacked = itemDtoSchema.safeParse({
    code: "METH-PON-160",
    name: "Methanol Ponpure 160kg",
    chemicalId: "ch-1",
    isLoose: false,
    uom: "DRUM",
    brandId: "br-1",
    packSize: 160,
    packUnit: "kg",
    canConvertToLoose: true,
    looseEquivalent: 200,
  });

  assert.equal(validPacked.success, true);

  const missingBrand = itemDtoSchema.safeParse({
    code: "NO-BRAND",
    name: "No Brand Drum",
    chemicalId: "ch-1",
    isLoose: false,
    uom: "PACK",
    brandId: null,
    packSize: 25,
    packUnit: "kg",
    canConvertToLoose: false,
    looseEquivalent: null,
  });

  assert.equal(missingBrand.success, false);

  const invalidLooseUomOnPacked = itemDtoSchema.safeParse({
    code: "BAD-PACKED-UOM",
    name: "Bad Packed UOM",
    chemicalId: "ch-1",
    isLoose: false,
    uom: "L",
    brandId: "br-1",
    packSize: 25,
    packUnit: "L",
    canConvertToLoose: false,
    looseEquivalent: null,
  });

  assert.equal(invalidLooseUomOnPacked.success, false);
});

test("Is loose = OFF: looseEquivalent required only when canConvertToLoose = true", () => {
  const nonConvertiblePacked = normalizeItemPayload({
    code: "SEAL-UNIT",
    name: "Sealed Unit",
    chemicalId: "ch-3",
    isLoose: false,
    uom: "UNIT",
    brandId: "br-1",
    packSize: 1,
    packUnit: "unit",
    canConvertToLoose: false,
    looseEquivalent: 50,
  });

  assert.equal(nonConvertiblePacked.canConvertToLoose, false);
  assert.equal(nonConvertiblePacked.looseEquivalent, null);

  const convertibleMissingEq = itemDtoSchema.safeParse({
    code: "CONV-MISS",
    name: "Convertible Missing Equivalent",
    chemicalId: "ch-3",
    isLoose: false,
    uom: "DRUM",
    brandId: "br-1",
    packSize: 160,
    packUnit: "kg",
    canConvertToLoose: true,
    looseEquivalent: null,
  });

  assert.equal(convertibleMissingEq.success, false);
});

test("Quantity decimals: loose allows up to 3 decimals, packed requires integers", () => {
  assert.equal(validateItemQuantity(1.25, true).valid, true);
  assert.equal(validateItemQuantity(0.125, true).valid, true);
  assert.equal(validateItemQuantity(0.1234, true).valid, false);

  assert.equal(validateItemQuantity(5, false).valid, true);
  assert.equal(validateItemQuantity(1.5, false).valid, false);
});
