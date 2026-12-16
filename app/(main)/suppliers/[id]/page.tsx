"use client";

import React from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePurchases, useSuppliers } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewSupplierPage() {
  const params = useParams<{ id: string }>();
  const { data: suppliers = [] } = useSuppliers();
  const { data: purchases = [] } = usePurchases();

  const supplier = suppliers.find((s) => s.id === params.id);

  usePageTitle(supplier ? supplier.name : "Supplier Details");

  if (!supplier) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Supplier not found.</p>
        <Button asChild variant="outline">
          <Link href="/suppliers">Back to Suppliers</Link>
        </Button>
      </div>
    );
  }

  const supplierPurchases = purchases.filter((p) => p.supplierId === supplier.id);

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title={supplier.name}
        description={`Supplier ID: ${supplier.code}`}
        backHref="/suppliers"
        actions={<StatusBadge status={supplier.status} />}
      />

      <Card className="border-[#E3E8F0] dark:border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
            Contact Details
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs text-slate-500">Supplier Code</p>
            <p className="font-mono font-semibold">{supplier.code}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Contact No</p>
            <p className="font-medium">{supplier.contactNo}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="font-medium">{supplier.email || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Address</p>
            <p className="font-medium">{supplier.address}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#E3E8F0] dark:border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
            Purchase History ({supplierPurchases.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {supplierPurchases.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">
              No purchases recorded from this supplier.
            </p>
          ) : (
            <div className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
              {supplierPurchases.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <Link
                      href={`/purchases/${p.id}`}
                      className="font-mono font-semibold text-[#1565C0] hover:underline"
                    >
                      {p.invoiceNo}
                    </Link>
                    <span className="ml-3 text-xs text-slate-500">{p.date}</span>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
