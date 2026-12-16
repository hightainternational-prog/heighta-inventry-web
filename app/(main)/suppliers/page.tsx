"use client";

import React from "react";

import { PartyDirectory } from "@/components/parties/PartyDirectory";
import {
  useSaveSupplier,
  useSuppliers,
  useToggleSupplierStatus,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function SuppliersPage() {
  usePageTitle("Suppliers");

  const { data: suppliers = [], isLoading } = useSuppliers();
  const saveSupplier = useSaveSupplier();
  const toggleStatus = useToggleSupplierStatus();

  return (
    <PartyDirectory
      kind="supplier"
      title="Suppliers"
      description="Manage chemical suppliers and vendor contact details."
      basePath="/suppliers"
      records={suppliers}
      isLoading={isLoading}
      isSaving={saveSupplier.isPending}
      isToggling={toggleStatus.isPending}
      onSave={(data) => saveSupplier.mutateAsync(data)}
      onToggleStatus={(id, status) => toggleStatus.mutateAsync({ id, status })}
    />
  );
}
