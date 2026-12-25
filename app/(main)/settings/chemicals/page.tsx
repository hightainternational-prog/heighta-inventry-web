"use client";

import React, { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/table/InventoryDataTable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  useChemicals,
  useDeleteChemical,
  useSaveChemical,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Chemical } from "@/types/inventory";

const chemicalSchema = z.object({
  name: z.string().min(1, "Chemical name is required"),
});

type ChemicalFormValues = z.infer<typeof chemicalSchema>;

export default function ChemicalsSettingsPage() {
  usePageTitle("Chemicals");

  const { data: chemicals = [], isLoading } = useChemicals();
  const saveChemical = useSaveChemical();
  const deleteChemical = useDeleteChemical();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Chemical | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Chemical | null>(null);

  const form = useForm<ChemicalFormValues>({
    resolver: zodResolver(chemicalSchema),
    defaultValues: { name: "" },
  });

  const openNew = () => {
    setEditing(null);
    form.reset({ name: "" });
    setModalOpen(true);
  };

  const openEdit = (chemical: Chemical) => {
    setEditing(chemical);
    form.reset({
      name: chemical.name,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ChemicalFormValues) => {
    await saveChemical.mutateAsync({
      id: editing?.id,
      name: values.name,
    });
    setModalOpen(false);
  };

  const columns: ColumnDef<Chemical>[] = [
    {
      accessorKey: "name",
      header: "Chemical Name",
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      meta: { align: "right" },
      enableSorting: false,
      cell: ({ row }) => (
        <div className="inline-flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => openEdit(row.original)}
            className="h-8 px-2 text-slate-600 hover:text-[var(--brand-primary)]"
          >
            <Pencil className="mr-1 h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleteTarget(row.original)}
            className="h-8 px-2 text-[#C62828] hover:bg-red-50"
          >
            <Trash2 className="mr-1 h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Chemicals"
        description="Manage base chemical classifications used for grouping packed and loose items."
        actions={
          <Button
            onClick={openNew}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            New Chemical
          </Button>
        }
      />

      <DataTable
        data={chemicals}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search chemicals or CAS No..."
        searchKeys={["name", "casNo", "description"]}
        emptyTitle="No chemicals added"
        emptyAction={
          <Button onClick={openNew} size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Add Chemical
          </Button>
        }
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Chemical" : "New Chemical"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chemical Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Methanol" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saveChemical.isPending}
                  className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  {saveChemical.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete chemical "${deleteTarget?.name}"?`}
        description="This action cannot be undone. Chemicals linked to items cannot be deleted."
        confirmLabel="Delete"
        variant="danger"
        isLoading={deleteChemical.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;

          try {
            await deleteChemical.mutateAsync(deleteTarget.id);
            setDeleteTarget(null);
          } catch {
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
