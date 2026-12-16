"use client";

import React, { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Plus, Power } from "lucide-react";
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
import type { EntityStatus } from "@/types/inventory";

export interface PartyRecord {
  id: string;
  code: string;
  name: string;
  address: string;
  contactNo: string;
  email: string;
  status: EntityStatus;
  createdAt: string;
}

const partySchema = z.object({
  code: z.string().min(1, "ID / Code is required"),
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  contactNo: z.string().min(1, "Contact number is required"),
  email: z.string().email("Enter a valid email address").or(z.literal("")),
});

type PartyFormValues = z.infer<typeof partySchema>;

interface PartyDirectoryProps {
  kind: "supplier" | "customer";
  title: string;
  description: string;
  basePath: string;
  records: PartyRecord[];
  isLoading: boolean;
  isSaving: boolean;
  isToggling: boolean;
  onSave: (
    data: Omit<PartyRecord, "id" | "createdAt"> & { id?: string }
  ) => Promise<any>;
  onToggleStatus: (id: string, status: EntityStatus) => Promise<any>;
}

export function PartyDirectory({
  kind,
  title,
  description,
  basePath,
  records,
  isLoading,
  isSaving,
  isToggling,
  onSave,
  onToggleStatus,
}: PartyDirectoryProps) {
  const router = useRouter();
  const singular = kind === "supplier" ? "Supplier" : "Customer";

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PartyRecord | null>(null);
  const [toggleTarget, setToggleTarget] = useState<PartyRecord | null>(null);

  const form = useForm<PartyFormValues>({
    resolver: zodResolver(partySchema),
    defaultValues: { code: "", name: "", address: "", contactNo: "", email: "" },
  });

  const openNew = () => {
    setEditing(null);
    form.reset({ code: "", name: "", address: "", contactNo: "", email: "" });
    setModalOpen(true);
  };

  const openEdit = (record: PartyRecord) => {
    setEditing(record);
    form.reset({
      code: record.code,
      name: record.name,
      address: record.address,
      contactNo: record.contactNo,
      email: record.email,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: PartyFormValues) => {
    await onSave({
      id: editing?.id,
      code: values.code,
      name: values.name,
      address: values.address,
      contactNo: values.contactNo,
      email: values.email,
      status: editing?.status ?? "active",
    });
    setModalOpen(false);
  };

  const columns: ColumnDef<PartyRecord>[] = [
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
      header: "Name",
      cell: ({ row }) => (
        <Link
          href={`${basePath}/${row.original.id}`}
          className="font-medium text-[#1565C0] hover:underline"
        >
          {row.original.name}
        </Link>
      ),
    },
    { accessorKey: "contactNo", header: "Contact No" },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => row.original.email || "—",
    },
    {
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => (
        <span className="max-w-[240px] truncate block text-slate-600 dark:text-slate-400">
          {row.original.address}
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
        const rec = row.original;

        return (
          <div className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.push(`${basePath}/${rec.id}`)}
              title="View"
              className="h-8 w-8"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => openEdit(rec)}
              title="Edit"
              className="h-8 w-8"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setToggleTarget(rec)}
              title={rec.status === "active" ? "Deactivate" : "Activate"}
              className={
                rec.status === "active"
                  ? "h-8 w-8 text-[#C62828] hover:bg-red-50"
                  : "h-8 w-8 text-[#2E7D32] hover:bg-emerald-50"
              }
            >
              <Power className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button
            onClick={openNew}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            New {singular}
          </Button>
        }
      />

      <DataTable
        data={records}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder={`Search ${title.toLowerCase()} by code, name, contact, email...`}
        searchKeys={["code", "name", "contactNo", "email", "address"]}
        statusFilterKey="status"
        statusOptions={[
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ]}
        emptyTitle={`No ${title.toLowerCase()} yet`}
        emptyAction={
          <Button onClick={openNew} size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Add {singular}
          </Button>
        }
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${singular}` : `New ${singular}`}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{singular} ID / Code *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={kind === "supplier" ? "SUP-001" : "CUS-001"}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact No *</FormLabel>
                      <FormControl>
                        <Input placeholder="011-2345678" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input placeholder={`Enter ${singular.toLowerCase()} name`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contact@company.lk" {...field} />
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
                      <Input placeholder="Street, City" {...field} />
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
                  disabled={isSaving}
                  className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  {isSaving ? "Saving..." : "Save"}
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
            ? `Inactive ${title.toLowerCase()} cannot be selected in new transactions.`
            : `This ${singular.toLowerCase()} will become active again.`
        }
        confirmLabel={toggleTarget?.status === "active" ? "Deactivate" : "Activate"}
        variant={toggleTarget?.status === "active" ? "danger" : "primary"}
        isLoading={isToggling}
        onConfirm={async () => {
          if (!toggleTarget) return;
          await onToggleStatus(
            toggleTarget.id,
            toggleTarget.status === "active" ? "inactive" : "active"
          );
          setToggleTarget(null);
        }}
      />
    </div>
  );
}
