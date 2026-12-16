"use client";

import React from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCustomers, useSales } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ViewCustomerPage() {
  const params = useParams<{ id: string }>();
  const { data: customers = [] } = useCustomers();
  const { data: sales = [] } = useSales();

  const customer = customers.find((c) => c.id === params.id);

  usePageTitle(customer ? customer.name : "Customer Details");

  if (!customer) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Customer not found.</p>
        <Button asChild variant="outline">
          <Link href="/customers">Back to Customers</Link>
        </Button>
      </div>
    );
  }

  const customerSales = sales.filter((s) => s.customerId === customer.id);

  return (
    <div className="space-y-5 p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title={customer.name}
        description={`Customer ID: ${customer.code}`}
        backHref="/customers"
        actions={<StatusBadge status={customer.status} />}
      />

      <Card className="border-[#E3E8F0] dark:border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
            Contact Details
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs text-slate-500">Customer Code</p>
            <p className="font-mono font-semibold">{customer.code}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Contact No</p>
            <p className="font-medium">{customer.contactNo}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="font-medium">{customer.email || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Address</p>
            <p className="font-medium">{customer.address}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#E3E8F0] dark:border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#0D3C75] dark:text-slate-100">
            Sales History ({customerSales.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {customerSales.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">
              No sales recorded for this customer.
            </p>
          ) : (
            <div className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
              {customerSales.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <Link
                      href={`/sales/${s.id}`}
                      className="font-mono font-semibold text-[#1565C0] hover:underline"
                    >
                      {s.invoiceNo}
                    </Link>
                    <span className="ml-3 text-xs text-slate-500">{s.date}</span>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
