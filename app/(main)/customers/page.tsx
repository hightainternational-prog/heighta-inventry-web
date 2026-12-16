"use client";

import React from "react";

import { PartyDirectory } from "@/components/parties/PartyDirectory";
import {
  useCustomers,
  useSaveCustomer,
  useToggleCustomerStatus,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function CustomersPage() {
  usePageTitle("Customers");

  const { data: customers = [], isLoading } = useCustomers();
  const saveCustomer = useSaveCustomer();
  const toggleStatus = useToggleCustomerStatus();

  return (
    <PartyDirectory
      kind="customer"
      title="Customers"
      description="Manage industrial and retail customers."
      basePath="/customers"
      records={customers}
      isLoading={isLoading}
      isSaving={saveCustomer.isPending}
      isToggling={toggleStatus.isPending}
      onSave={(data) => saveCustomer.mutateAsync(data)}
      onToggleStatus={(id, status) => toggleStatus.mutateAsync({ id, status })}
    />
  );
}
