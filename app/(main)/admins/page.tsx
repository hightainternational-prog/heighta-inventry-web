"use client";

import React, { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Pencil,
  Plus,
  Power,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useForm } from "react-hook-form";

import { PrivilegePicker } from "@/components/admins/PrivilegePicker";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminPrivileges,
  useAdmins,
  useCreateAdmin,
  useSetAdminPrivileges,
  useUpdateAdmin,
  useUpdateAdminStatus,
} from "@/hooks/api/useAdmins";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTableState } from "@/hooks/useTableState";
import {
  ADMIN_PRIVILEGES,
  createAdminSchema,
  setPrivilegesSchema,
  updateAdminSchema,
  type Admin,
  type CreateAdminFormValues,
  type SetPrivilegesFormValues,
  type UpdateAdminBody,
  type UpdateAdminFormValues,
} from "@/types/dto/admin.dto";

export default function AdminsPage() {
  usePageTitle("Admins & Privileges");

  const session = useSession();
  const currentUserId = session?.user?.id;

  const table = useTableState({
    initialLimit: 20,
    initialSortBy: "createdAt",
    initialSortOrder: "desc",
  });

  const { data: pageData, isLoading, isError } = useAdmins(table.queryParams);
  const { data: availablePrivileges = [...ADMIN_PRIVILEGES] } = useAdminPrivileges();

  const createAdmin = useCreateAdmin();
  const updateAdmin = useUpdateAdmin();
  const setPrivileges = useSetAdminPrivileges();
  const updateStatus = useUpdateAdminStatus();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Admin | null>(null);
  const [privTarget, setPrivTarget] = useState<Admin | null>(null);
  const [statusTarget, setStatusTarget] = useState<Admin | null>(null);

  const createForm = useForm<CreateAdminFormValues>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: {
      username: "",
      password: "",
      allPrivileges: false,
      privileges: ["dashboard"],
    },
  });

  const editForm = useForm<UpdateAdminFormValues>({
    resolver: zodResolver(updateAdminSchema),
    defaultValues: {
      username: "",
      password: "",
      allPrivileges: false,
      privileges: [],
    },
  });

  const privForm = useForm<SetPrivilegesFormValues>({
    resolver: zodResolver(setPrivilegesSchema),
    defaultValues: {
      allPrivileges: false,
      privileges: [],
    },
  });

  const openCreate = () => {
    createForm.reset({
      username: "",
      password: "",
      allPrivileges: false,
      privileges: ["dashboard"],
    });
    setCreateOpen(true);
  };

  const openEdit = (admin: Admin) => {
    setEditTarget(admin);
    editForm.reset({
      username: admin.username,
      password: "",
      allPrivileges: admin.allPrivileges,
      privileges: admin.privileges,
    });
  };

  const openPrivEditor = (admin: Admin) => {
    setPrivTarget(admin);
    privForm.reset({
      allPrivileges: admin.allPrivileges,
      privileges: admin.privileges,
    });
  };

  const handleCreateSubmit = async (values: CreateAdminFormValues) => {
    await createAdmin.mutateAsync({
      username: values.username,
      password: values.password,
      allPrivileges: values.allPrivileges,
      privileges: values.allPrivileges ? [] : values.privileges,
    });
    setCreateOpen(false);
  };

  const handleEditSubmit = async (values: UpdateAdminFormValues) => {
    if (!editTarget) return;

    const body: UpdateAdminBody = {};

    if (values.username.trim() !== editTarget.username) {
      body.username = values.username.trim();
    }

    if (values.password.trim() !== "") {
      body.password = values.password;
    }

    if (!editTarget.isSuperAdmin) {
      const prevPrivs = [...editTarget.privileges].sort().join(",");
      const nextPrivs = [...values.privileges].sort().join(",");

      if (values.allPrivileges !== editTarget.allPrivileges) {
        body.allPrivileges = values.allPrivileges;
        body.privileges = values.allPrivileges ? [] : values.privileges;
      } else if (!values.allPrivileges && prevPrivs !== nextPrivs) {
        body.privileges = values.privileges;
      }
    }

    if (Object.keys(body).length === 0) {
      setEditTarget(null);

      return;
    }

    await updateAdmin.mutateAsync({ id: editTarget.id, body });
    setEditTarget(null);
  };

  const handlePrivSubmit = async (values: SetPrivilegesFormValues) => {
    if (!privTarget) return;

    await setPrivileges.mutateAsync({
      id: privTarget.id,
      body: {
        allPrivileges: values.allPrivileges,
        privileges: values.allPrivileges ? [] : values.privileges,
      },
    });
    setPrivTarget(null);
  };

  const items = pageData?.items ?? [];
  const total = pageData?.total ?? 0;
  const totalPages = pageData?.totalPages ?? 1;

  const renderSortIcon = (col: string) => {
    if (table.sortBy !== col) return <ArrowUpDown className="h-3 w-3 opacity-45" />;

    return table.sortOrder === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5" />
    );
  };

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Admins & Privileges"
        description="Manage administrator accounts and per-section access privileges."
        actions={
          <Button
            onClick={openCreate}
            className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            New Admin
          </Button>
        }
      />

      {/* Search & Status Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              placeholder="Search by username..."
              className="h-9 pl-9 bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700"
            />
          </div>

          <Select
            value={table.isActive}
            onValueChange={(val) =>
              table.setIsActive(val as "all" | "true" | "false")
            }
          >
            <SelectTrigger className="h-9 w-[150px] bg-white dark:bg-slate-950 border-[#E3E8F0] dark:border-slate-700">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="true">Active</SelectItem>
              <SelectItem value="false">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {total} {total === 1 ? "admin" : "admins"}
        </div>
      </div>

      {/* Admins Table */}
      {isLoading ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-primary)] border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading admin accounts...</p>
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
          <p className="text-sm font-medium text-[#C62828]">
            Unable to load admin accounts.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="max-h-[600px] overflow-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-[#EBF3FC] dark:bg-slate-800 border-b border-[#E3E8F0] dark:border-slate-700 text-xs font-semibold uppercase tracking-wide text-[#0D3C75] dark:text-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5 text-left">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("username")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Username
                      {renderSortIcon("username")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-left">Status</th>
                  <th className="px-3.5 py-2.5 text-left">Role</th>
                  <th className="px-3.5 py-2.5 text-left">Privileges</th>
                  <th className="px-3.5 py-2.5 text-left">
                    <button
                      type="button"
                      onClick={() => table.toggleSort("createdAt")}
                      className="inline-flex items-center gap-1 hover:text-[var(--brand-primary)]"
                    >
                      Created
                      {renderSortIcon("createdAt")}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8F0] dark:divide-slate-800">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                        <p className="text-sm font-semibold text-[#1A2233] dark:text-slate-100">
                          No admin accounts found
                        </p>
                        <p className="text-xs text-slate-500">
                          Try adjusting your search or filter, or create a new admin.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  items.map((admin) => {
                    const isSelf = Boolean(currentUserId && admin.id === currentUserId);
                    const protectStatus = admin.isSuperAdmin || isSelf;
                    const protectPrivileges = admin.isSuperAdmin;

                    return (
                      <tr
                        key={admin.id}
                        className="transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800/60"
                      >
                        <td className="px-3.5 py-2.5 font-medium text-[#1A2233] dark:text-slate-100">
                          <div className="flex items-center gap-2">
                            <span>{admin.username}</span>
                            {isSelf && (
                              <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge
                            status={admin.isActive ? "active" : "inactive"}
                          />
                        </td>
                        <td className="px-3.5 py-2.5">
                          {admin.isSuperAdmin ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FC] dark:bg-blue-950/60 px-2.5 py-0.5 text-xs font-semibold text-[#1565C0] dark:text-blue-300">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Super Admin
                            </span>
                          ) : (
                            <span className="text-xs text-slate-600 dark:text-slate-400">
                              Admin
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs">
                          {admin.allPrivileges ? (
                            <span className="inline-flex rounded bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 font-semibold text-[#2E7D32] dark:text-emerald-300">
                              All
                            </span>
                          ) : (
                            <span className="inline-flex rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                              {admin.privileges.length} sections
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {new Date(admin.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(admin)}
                              className="h-8 px-2 text-slate-600 hover:text-[var(--brand-primary)]"
                            >
                              <Pencil className="mr-1 h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={protectPrivileges}
                              title={
                                protectPrivileges
                                  ? "Super admin privileges cannot be edited"
                                  : "Edit privileges"
                              }
                              onClick={() => openPrivEditor(admin)}
                              className="h-8 px-2 text-slate-600 hover:text-[var(--brand-primary)] disabled:opacity-40"
                            >
                              <KeyRound className="mr-1 h-3.5 w-3.5" />
                              Privileges
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={protectStatus}
                              title={
                                admin.isSuperAdmin
                                  ? "Super admin cannot be deactivated"
                                  : isSelf
                                    ? "You cannot deactivate your own account"
                                    : admin.isActive
                                      ? "Deactivate"
                                      : "Activate"
                              }
                              onClick={() => setStatusTarget(admin)}
                              className={
                                admin.isActive
                                  ? "h-8 px-2 text-[#C62828] hover:bg-red-50 disabled:opacity-40"
                                  : "h-8 px-2 text-[#2E7D32] hover:bg-emerald-50 disabled:opacity-40"
                              }
                            >
                              <Power className="mr-1 h-3.5 w-3.5" />
                              {admin.isActive ? "Deactivate" : "Activate"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#E3E8F0] dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
            <span className="tabular-nums">
              Page {table.page} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                disabled={table.page <= 1}
                onClick={() => table.setPage(table.page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                disabled={table.page >= totalPages}
                onClick={() => table.setPage(table.page + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Admin Modal */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => !createAdmin.isPending && setCreateOpen(open)}
      >
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader>
            <DialogTitle>New Admin Account</DialogTitle>
            <DialogDescription>
              Create an admin user and assign section access privileges.
            </DialogDescription>
          </DialogHeader>
          <Form {...createForm}>
            <form
              onSubmit={createForm.handleSubmit(handleCreateSubmit)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={createForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. storekeeper" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password *</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Min 6 characters"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={createForm.control}
                name="privileges"
                render={() => (
                  <FormItem>
                    <FormLabel>Section Privileges *</FormLabel>
                    <PrivilegePicker
                      availablePrivileges={availablePrivileges}
                      allPrivileges={createForm.watch("allPrivileges")}
                      selectedPrivileges={createForm.watch("privileges")}
                      onAllPrivilegesChange={(checked) =>
                        createForm.setValue("allPrivileges", checked, {
                          shouldValidate: true,
                        })
                      }
                      onPrivilegesChange={(privs) =>
                        createForm.setValue("privileges", privs, {
                          shouldValidate: true,
                        })
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={createAdmin.isPending}
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createAdmin.isPending}
                  className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  {createAdmin.isPending ? "Creating..." : "Create Admin"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Admin Modal */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) =>
          !updateAdmin.isPending && !open && setEditTarget(null)
        }
      >
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader>
            <DialogTitle>Edit Admin: {editTarget?.username}</DialogTitle>
            <DialogDescription>
              Update username, reset password (optional), or adjust privileges.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form
              onSubmit={editForm.handleSubmit(handleEditSubmit)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={editForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password (optional)</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Leave blank to keep current"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {editTarget?.isSuperAdmin ? (
                <p className="rounded-md bg-[#EBF3FC] dark:bg-slate-800 px-3 py-2 text-xs text-[#0D3C75] dark:text-slate-300">
                  Super admin privileges are protected and cannot be modified.
                </p>
              ) : (
                <FormField
                  control={editForm.control}
                  name="privileges"
                  render={() => (
                    <FormItem>
                      <FormLabel>Section Privileges *</FormLabel>
                      <PrivilegePicker
                        availablePrivileges={availablePrivileges}
                        allPrivileges={editForm.watch("allPrivileges")}
                        selectedPrivileges={editForm.watch("privileges")}
                        onAllPrivilegesChange={(checked) =>
                          editForm.setValue("allPrivileges", checked, {
                            shouldValidate: true,
                          })
                        }
                        onPrivilegesChange={(privs) =>
                          editForm.setValue("privileges", privs, {
                            shouldValidate: true,
                          })
                        }
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={updateAdmin.isPending}
                  onClick={() => setEditTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateAdmin.isPending}
                  className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  {updateAdmin.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Quick Privileges Modal */}
      <Dialog
        open={Boolean(privTarget)}
        onOpenChange={(open) =>
          !setPrivileges.isPending && !open && setPrivTarget(null)
        }
      >
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader>
            <DialogTitle>
              Privileges: {privTarget?.username}
            </DialogTitle>
            <DialogDescription>
              Choose which sections this admin account can access.
            </DialogDescription>
          </DialogHeader>
          <Form {...privForm}>
            <form
              onSubmit={privForm.handleSubmit(handlePrivSubmit)}
              className="space-y-4"
            >
              <FormField
                control={privForm.control}
                name="privileges"
                render={() => (
                  <FormItem>
                    <PrivilegePicker
                      availablePrivileges={availablePrivileges}
                      allPrivileges={privForm.watch("allPrivileges")}
                      selectedPrivileges={privForm.watch("privileges")}
                      disabled={Boolean(privTarget?.isSuperAdmin)}
                      onAllPrivilegesChange={(checked) =>
                        privForm.setValue("allPrivileges", checked, {
                          shouldValidate: true,
                        })
                      }
                      onPrivilegesChange={(privs) =>
                        privForm.setValue("privileges", privs, {
                          shouldValidate: true,
                        })
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={setPrivileges.isPending}
                  onClick={() => setPrivTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    setPrivileges.isPending || Boolean(privTarget?.isSuperAdmin)
                  }
                  className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                >
                  {setPrivileges.isPending ? "Saving..." : "Save Privileges"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Activate / Deactivate Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive
            ? `Deactivate "${statusTarget.username}"?`
            : `Activate "${statusTarget?.username}"?`
        }
        description={
          statusTarget?.isActive
            ? "This admin will no longer be able to sign in until reactivated."
            : "This admin account will be able to sign in again."
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Activate"}
        variant={statusTarget?.isActive ? "danger" : "primary"}
        isLoading={updateStatus.isPending}
        onConfirm={async () => {
          if (!statusTarget) return;

          try {
            await updateStatus.mutateAsync({
              id: statusTarget.id,
              isActive: !statusTarget.isActive,
            });
          } finally {
            setStatusTarget(null);
          }
        }}
      />
    </div>
  );
}
