"use client";

import React, { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Power } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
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
  useLocations,
  useSaveLocation,
  useToggleLocationStatus,
} from "@/hooks/api/useInventory";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Location } from "@/types/inventory";

const locationSchema = z.object({
  code: z.string().min(1, "Warehouse code is required"),
  name: z.string().min(1, "Warehouse name is required"),
  address: z.string().min(1, "Address is required"),
});

type LocationFormValues = z.infer<typeof locationSchema>;

export default function LocationsSettingsPage() {
  usePageTitle("Locations");

  const { data: locations = [], isLoading } = useLocations();
  const saveLocation = useSaveLocation();
  const toggleStatus = useToggleLocationStatus();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Location | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Location | null>(null);

  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: { code: "", name: "", address: "" },
  });

  const openNew = () => {
    setEditing(null);
    form.reset({ code: "", name: "", address: "" });
    setModalOpen(true);
  };

  const openEdit = (loc: Location) => {
    setEditing(loc);
    form.reset({ code: loc.code, name: loc.name, address: loc.address || "" });
    setModalOpen(true);
  };

  const onSubmit = async (values: LocationFormValues) => {
    await saveLocation.mutateAsync({
      id: editing?.id,
      code: values.code,
      name: values.name,
      address: values.address,
      status: editing?.status ?? "active",
    });
    setModalOpen(false);
  };

  const columns: ColumnDef<Location>[] = [
    {
      accessorKey: "code",
      header: "Code",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-[#0D3C75] dark:text-blue-300">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "Warehouse Name",
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => (
        <span className="text-slate-600 dark:text-slate-400">
          {row.original.address || "—"}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "Actions",
      meta: { align: "right" },
      enableSorting: false,
      cell: ({ row }) => {
        const loc = row.original;

        return (
          <div className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => openEdit(loc)}
              className="h-8 px-2 text-slate-600 hover:text-[var(--brand-primary)]"
            >
              <Pencil className="mr-1 h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setToggleTarget(loc)}
              className={
                loc.status === "active"
                  ? "h-8 px-2 text-[#C62828] hover:bg-red-50"
                  : "h-8 px-2 text-[#2E7D32] hover:bg-emerald-50"
              }
            >
              <Power className="mr-1 h-3.5 w-3.5" />
              {loc.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Warehouse Locations"
        description="Manage warehouses and storage locations."
        actions={
          <Button
            onClick={openNew}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            New Location
          </Button>
        }
      />

      <DataTable
        data={locations}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Search by code, name, or address..."
        searchKeys={["code", "name", "address"]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ]}
        emptyTitle="No warehouse locations"
        emptyAction={
          <Button onClick={openNew} size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Add Location
          </Button>
        }
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Location" : "New Warehouse Location"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. WH1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Delgoda Main Warehouse" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Industrial Zone, Colombo" {...field} />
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
                  disabled={saveLocation.isPending}
                  className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  {saveLocation.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onOpenChange={(open) => !open && setToggleTarget(null)}
        title={
          toggleTarget?.status === "active"
            ? `Deactivate "${toggleTarget.name}"?`
            : `Activate "${toggleTarget?.name}"?`
        }
        description={
          toggleTarget?.status === "active"
            ? "Inactive warehouses cannot be selected for new transactions."
            : "This warehouse will become available for transactions again."
        }
        confirmLabel={toggleTarget?.status === "active" ? "Deactivate" : "Activate"}
        variant={toggleTarget?.status === "active" ? "danger" : "primary"}
        isLoading={toggleStatus.isPending}
        onConfirm={async () => {
          if (!toggleTarget) return;
          await toggleStatus.mutateAsync({
            id: toggleTarget.id,
            status: toggleTarget.status === "active" ? "inactive" : "active",
          });
          setToggleTarget(null);
        }}
      />
    </div>
  );
}
