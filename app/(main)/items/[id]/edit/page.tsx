"use client";

import React from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { ItemForm } from "@/components/items/ItemForm";
import { Button } from "@/components/ui/button";
import { useItems } from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function EditItemPage() {
  usePageTitle("Edit Item");

  const params = useParams<{ id: string }>();
  const { data: items = [] } = useItems();
  const item = items.find((i) => i.id === params.id);

  if (!item) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-slate-600">Item not found.</p>
        <Button asChild variant="outline">
          <Link href="/items">Back to Items</Link>
        </Button>
      </div>
    );
  }

  return <ItemForm initialItem={item} />;
}
