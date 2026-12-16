"use client";

import React from "react";

import { ItemForm } from "@/components/items/ItemForm";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function NewItemPage() {
  usePageTitle("New Item");

  return <ItemForm />;
}
