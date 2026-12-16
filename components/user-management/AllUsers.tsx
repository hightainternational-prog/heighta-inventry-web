"use client";

import React, { useState, useMemo, useCallback } from "react";

import { useSearchParams, useRouter, usePathname } from "next/navigation";

import { Separator } from "@/components/ui/separator";
import { DeleteConfirmationModal } from "@/components/common/DeleteConfirmationModal";

import { useSuccessModal } from "@/hooks/modals/useSuccessModal";

import type { User } from "@/types/user";
import { DUMMY_USERS } from "@/data/users";
import type { FilterSelections } from "@/components/common/filters/FilterModal";
import type { UserTabType } from "@/app/(main)/user-management/page";

import { UserStatsRow } from "./views/UserStatsRow";
import { UserTableToolbar } from "./views/UserTableToolbar";
import { UserTable } from "./views/UserTable";

// ===== CONSTANTS =====

const ITEMS_PER_PAGE = 10;

// ===== COMPONENT =====

interface AllUsersProps {
  activeTab: UserTabType;
}

export function AllUsers({ activeTab }: AllUsersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = Number(searchParams.get("page") ?? "1");

  // ── Local state ──
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSelections, setFilterSelections] = useState<FilterSelections>({});
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { setSuccessData, setOpenSuccessModal } = useSuccessModal();

  // ── Filtered data ──
  const filteredUsers = useMemo(() => {
    let users = DUMMY_USERS;

    // Tab-level status filter
    if (activeTab !== "all") {
      users = users.filter((u) => u.status === activeTab);
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();

      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
      );
    }

    // Modal filter selections
    const roleFilter = filterSelections["role"] as string[] | undefined;

    if (roleFilter?.length) {
      users = users.filter((u) => roleFilter.includes(u.role));
    }

    const statusFilter = filterSelections["status"] as string[] | undefined;

    if (statusFilter?.length) {
      users = users.filter((u) => statusFilter.includes(u.status));
    }

    const deptFilter = filterSelections["department"] as string[] | undefined;

    if (deptFilter?.length) {
      users = users.filter((u) => deptFilter.includes(u.department));
    }

    return users;
  }, [activeTab, searchQuery, filterSelections]);

  // ── Stats ──
  const stats = useMemo(() => {
    const all = DUMMY_USERS;

    return {
      total: all.length,
      active: all.filter((u) => u.status === "active").length,
      inactive: all.filter((u) => u.status === "inactive").length,
      pending: all.filter((u) => u.status === "pending").length,
    };
  }, []);

  // ── Pagination ──
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  const handlePageChange = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParams.toString());

      if (page === 1) {
        params.delete("page");
      } else {
        params.set("page", page.toString());
      }

      router.replace(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  // ── Bulk selection handlers ──
  const handleSelectAll = useCallback(() => {
    const next: Record<string, boolean> = {};

    filteredUsers.forEach((u) => {
      next[u.id] = true;
    });
    setRowSelection(next);
  }, [filteredUsers]);

  const handleClearSelection = useCallback(() => {
    setRowSelection({});
  }, []);

  const handleDeleteSelected = useCallback(() => {
    const count = Object.values(rowSelection).filter(Boolean).length;

    setRowSelection({});
    setSuccessData({
      title: `${count} user(s) deleted successfully!`,
      backButtonText: "Done",
      function: () => {},
    });
    setOpenSuccessModal(true);
  }, [rowSelection, setSuccessData, setOpenSuccessModal]);

  // ── Single delete handler ──
  const handleDeleteUser = useCallback((user: User) => {
    setDeleteTarget(user);
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return;

    setDeleteTarget(null);
    setSuccessData({
      title: `"${deleteTarget.name}" has been deleted successfully!`,
      backButtonText: "Done",
      function: () => {},
    });
    setOpenSuccessModal(true);
  }, [deleteTarget, setSuccessData, setOpenSuccessModal]);

  // ── Selected count ──
  const selectedCount = Object.values(rowSelection).filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Stats Row */}
      <UserStatsRow
        totalUsers={stats.total}
        activeUsers={stats.active}
        inactiveUsers={stats.inactive}
        pendingUsers={stats.pending}
      />

      <Separator className="bg-[#E4E4E7] dark:bg-slate-700" />

      {/* Toolbar */}
      <UserTableToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterSelections={filterSelections}
        onFilterApply={setFilterSelections}
        selectedCount={selectedCount}
        onSelectAll={handleSelectAll}
        onClearSelection={handleClearSelection}
        onDeleteSelected={handleDeleteSelected}
      />

      {/* Table */}
      <UserTable
        data={paginatedUsers}
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        onDeleteUser={handleDeleteUser}
      />

      {/* Single-User Delete Confirmation */}
      <DeleteConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This will permanently remove the user and all associated data. This action cannot be undone."
      />
    </div>
  );
}
