"use client";

import React from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { ItemForm } from "@/components/items/ItemForm";
import { Button } from "@/components/ui/button";
import { useItem } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function EditItemPage() {
  usePageTitle("Edit Item");

  const params = useParams<{ id: string }>();
  const { data: item, isLoading, isError } = useItem(params.id);

  if (isLoading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading item...</p>
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">
          {isError ? "Unable to load item." : "Item not found."}
        </p>
        <Button asChild variant="outline">
          <Link href="/items">Back to Items</Link>
        </Button>
      </div>
    );
  }

  return <ItemForm initialItem={item} />;
}
