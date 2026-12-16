"use client";

import React, { useState } from "react";

import { useRouter } from "next/navigation";

import { Mail, Phone, Building2, Shield, Calendar, Clock, Pencil, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { BUTTON_STYLES } from "@/lib/constants/theme";
import { BackButton } from "@/components/common/BackButton";
import { StatusPopover } from "@/components/common/StatusPopover";
import { DeleteConfirmationModal } from "@/components/common/DeleteConfirmationModal";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSuccessModal } from "@/hooks/modals/useSuccessModal";

import { DUMMY_USERS, USER_STATUS_OPTIONS } from "@/data/users";

interface UserDetailProps {
  userId: string;
}

export default function UserDetail({ userId }: UserDetailProps) {
  const router = useRouter();
  const user = DUMMY_USERS.find((u) => u.id === userId);
  const [showDelete, setShowDelete] = useState(false);
  const { setSuccessData, setOpenSuccessModal } = useSuccessModal();

  if (!user) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <p className="text-muted-foreground">User not found.</p>
      </div>
    );
  }

  const handleDelete = () => {
    setShowDelete(false);
    setSuccessData({
      title: `"${user.name}" has been deleted.`,
      backButtonText: "Back to Users",
      function: () => router.push("/user-management"),
    });
    setOpenSuccessModal(true);
  };

  const infoRows: { icon: React.ReactNode; label: string; value: string }[] = [
    { icon: <Mail className="h-4 w-4" />, label: "Email", value: user.email },
    { icon: <Phone className="h-4 w-4" />, label: "Phone", value: user.phone },
    { icon: <Building2 className="h-4 w-4" />, label: "Department", value: user.department },
    { icon: <Shield className="h-4 w-4" />, label: "Role", value: user.role },
    {
      icon: <Calendar className="h-4 w-4" />,
      label: "Joined",
      value: new Date(user.joinedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    },
    {
      icon: <Clock className="h-4 w-4" />,
      label: "Last Active",
      value: new Date(user.lastActive).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    },
  ];

  return (
    <div className="space-y-6">
      <BackButton href="/user-management" label="Back to Users" />

      {/* ── Profile Header ── */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg font-semibold bg-[var(--brand-primary-light)] text-[var(--brand-primary)]">
                {user.name.split(" ").map((n) => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-foreground">{user.name}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <StatusPopover value={user.status} options={USER_STATUS_OPTIONS} readOnly />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push(`/user-management/add?edit=${user.id}`)}
              className={cn(BUTTON_STYLES.secondary.md, "gap-2")}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className={cn(BUTTON_STYLES.destructive.md, "gap-2")}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* ── Info Grid ── */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h3 className="mb-4 text-base font-semibold text-foreground">User Information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {infoRows.map((row) => (
            <div key={row.label} className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                {row.icon}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{row.label}</p>
                <p className="text-sm font-medium text-foreground">{row.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bio Section ── */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h3 className="mb-3 text-base font-semibold text-foreground">Bio</h3>
        <div
          className="prose prose-sm max-w-none text-muted-foreground dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: user.bio }}
        />
      </div>

      {/* ── Delete Modal ── */}
      <DeleteConfirmationModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title={`Delete "${user.name}"?`}
        description="This will permanently remove the user and all associated data. This action cannot be undone."
      />
    </div>
  );
}
