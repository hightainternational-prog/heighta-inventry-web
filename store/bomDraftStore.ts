import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface BomDraftRow {
  itemId: string;
  qtyPerUnit: number;
}

export interface BomDraftState {
  date: string;
  jcNo: string;
  locationId: string;
  outputItemId: string;
  outputQty: number;
  note: string;
  inputs: BomDraftRow[];
  setDraft: (partial: Partial<Omit<BomDraftState, "setDraft" | "resetDraft">>) => void;
  resetDraft: () => void;
}

const getInitialDraft = () => ({
  date: new Date().toISOString().slice(0, 10),
  jcNo: "",
  locationId: "",
  outputItemId: "",
  outputQty: 1,
  note: "",
  inputs: [{ itemId: "", qtyPerUnit: 1 }],
});

export const useBomDraftStore = create<BomDraftState>()(
  persist(
    (set) => ({
      ...getInitialDraft(),
      setDraft: (partial) => set((state) => ({ ...state, ...partial })),
      resetDraft: () => set(getInitialDraft()),
    }),
    {
      name: "heighta-bom-draft-store",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
