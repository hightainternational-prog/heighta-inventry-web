"use client";

import React from "react";

import { useRouter } from "next/navigation";

import { MoreVertical, Eye, Pencil, Trash2 } from "lucide-react";

import { DataTable, type Column } from "@/components/common/table/DataTable";
import { StatusPopover } from "@/components/common/StatusPopover";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useSuccessModal } from "@/hooks/modals/useSuccessModal";
import { useWarningModal } from "@/hooks/modals/useWarningModal";

import type { User } from "@/types/user";
import { USER_STATUS_OPTIONS } from "@/data/users";

// ===== TYPES =====

interface UserTableProps {
  data: User[];
  rowSelection: Record<string, boolean>;
  setRowSelection: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onDeleteUser: (user: User) => void;
}

// ===== COMPONENT =====

export function UserTable({
  data,
  rowSelection,
  setRowSelection,
  currentPage,
  totalPages,
  onPageChange,
  onDeleteUser,
}: UserTableProps) {
  const router = useRouter();

  const { setWarningData, setOpenWarningModal } = useWarningModal();
  const { setSuccessData, setOpenSuccessModal } = useSuccessModal();

  // ── Row selection helpers ──
  const isAllSelected = data.length > 0 && data.every((u) => rowSelection[u.id]);
  const isSomeSelected = data.some((u) => rowSelection[u.id]) && !isAllSelected;
  const selectedCount = Object.values(rowSelection).filter(Boolean).length;

  const toggleAll = () => {
    if (isAllSelected) {
      setRowSelection({});
    } else {
      const next: Record<string, boolean> = {};

      data.forEach((u) => {
        next[u.id] = true;
      });
      setRowSelection(next);
    }
  };

  const toggleRow = (id: string) => {
    setRowSelection((prev) => {
      const next = { ...prev };

      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }

      return next;
    });
  };

  // ── Status change handler ──
  const handleStatusChange = (user: User, newStatus: string) => {
    setWarningData({
      title: `Change ${user.name}'s status to "${newStatus}"?`,
      backButtonText: "Confirm",
      function: () => {
        setSuccessData({
          title: `${user.name}'s status updated to "${newStatus}"!`,
          backButtonText: "Done",
          function: () => {},
        });
        setOpenSuccessModal(true);
      },
    });
    setOpenWarningModal(true);
  };

  // ── Table columns ──
  const columns: Column<User>[] = [
    // Checkbox column
    {
      id: "select",
      headerClassName: "w-[40px]",
      className: "w-[40px]",
      header: () => (
        <Checkbox
          checked={isAllSelected ? true : isSomeSelected ? "indeterminate" : false}
          onCheckedChange={toggleAll}
          aria-label="Select all rows"
        />
      ),
      cell: (user) => (
        <Checkbox
          checked={!!rowSelection[user.id]}
          onCheckedChange={() => toggleRow(user.id)}
          aria-label={`Select ${user.name}`}
        />
      ),
    },

    // User column
    {
      id: "name",
      header: "User",
      headerClassName: "min-w-[200px]",
      cell: (user) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs font-medium bg-[var(--brand-primary-light)] text-[var(--brand-primary)]">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#0F172B] dark:text-slate-100">
              {user.name}
            </span>
            <span className="text-xs text-[#62748E] dark:text-slate-400">{user.email}</span>
          </div>
        </div>
      ),
    },

    // ID column
    {
      id: "id",
      header: "ID",
      headerClassName: "min-w-[100px]",
      cell: (user) => (
        <span className="text-xs font-mono text-[#62748E] dark:text-slate-400">{user.id}</span>
      ),
    },

    // Role column
    {
      id: "role",
      header: "Role",
      headerClassName: "min-w-[100px]",
      cell: (user) => (
        <span className="inline-flex items-center rounded-md bg-[#F1F5F9] dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-[#0F172B] dark:text-slate-200">
          {user.role}
        </span>
      ),
    },

    // Department column
    {
      id: "department",
      header: "Department",
      headerClassName: "min-w-[120px]",
      cell: (user) => (
        <span className="text-sm text-[#0F172B] dark:text-slate-200">{user.department}</span>
      ),
    },

    // Status column
    {
      id: "status",
      header: "Status",
      headerClassName: "min-w-[120px]",
      cell: (user) => (
        <StatusPopover
          value={user.status}
          options={USER_STATUS_OPTIONS}
          onValueChange={(val) => handleStatusChange(user, val)}
        />
      ),
    },

    // Last Active column
    {
      id: "lastActive",
      header: "Last Active",
      headerClassName: "min-w-[120px]",
      cell: (user) => (
        <span className="text-xs text-[#62748E] dark:text-slate-400">
          {new Date(user.lastActive).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      ),
    },

    // Actions column (MoreVertical dropdown)
    {
      id: "actions",
      header: "",
      headerClassName: "w-[48px]",
      className: "w-[48px]",
      cell: (user) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#62748E] dark:text-slate-400 transition-colors hover:bg-[#F1F5F9] dark:hover:bg-slate-800 focus:outline-none"
              aria-label={`Actions for ${user.name}`}
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[140px]">
            <DropdownMenuItem
              onClick={() => router.push(`/user-management/view/${user.id}`)}
              className="cursor-pointer hover:bg-[var(--brand-primary-light)] focus:bg-[var(--brand-primary-light)]"
            >
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push(`/user-management/add?edit=${user.id}`)}
              className="cursor-pointer hover:bg-[var(--brand-primary-light)] focus:bg-[var(--brand-primary-light)]"
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDeleteUser(user)}
              className="cursor-pointer text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-600 dark:hover:bg-red-950 dark:focus:bg-red-950"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <DataTable
      data={data}
      columns={columns}
      keyExtractor={(u) => u.id}
      pagination={{
        variant: "simple",
        totalCount: data.length,
        selectedRowCount: selectedCount,
        currentPage,
        totalPages,
        onPageChange,
        itemsPerPage: 10,
      }}
    />
  );
}
