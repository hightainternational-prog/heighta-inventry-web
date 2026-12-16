"use client";

import React, { Suspense, useState } from "react";

import { useSearchParams, useRouter, usePathname } from "next/navigation";

import { Circle, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { TAB_STYLES, BUTTON_STYLES } from "@/lib/constants/theme";
import CommonTableLoading from "@/components/common/CommonTableLoading";
import { AllUsers } from "@/components/user-management/AllUsers";
import { AddUserPanel } from "@/components/user-management/modals/AddUserPanel";

export type UserTabType = "all" | "active" | "inactive" | "pending";

const tabs = [
  { value: "all", label: "All Users", mobileLabel: "All" },
  { value: "active", label: "Active Users", mobileLabel: "Active" },
  { value: "inactive", label: "Inactive", mobileLabel: "Inactive" },
  { value: "pending", label: "Pending", mobileLabel: "Pending" },
] as const;

export default function UserManagementPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const currentTab = searchParams.get("tab") as UserTabType;

  const activeTab = tabs.some((t) => t.value === currentTab)
    ? currentTab
    : "all";

  // ===== MODAL STATE =====
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  const handleTabChange = (tabValue: UserTabType) => {
    const params = new URLSearchParams(searchParams.toString());

    params.set("tab", tabValue);
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* Header Section */}
      <div className="flex items-center justify-between gap-4 flex-nowrap">
        {/* Tabs */}
        <div className={TAB_STYLES.container}>
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => handleTabChange(tab.value)}
              className={cn(
                TAB_STYLES.triggerBase,
                "w-auto px-4",
                activeTab === tab.value
                  ? TAB_STYLES.active
                  : TAB_STYLES.inactive
              )}
            >
              <Circle className="h-4 w-4" />
              <span className="hidden md:inline">{tab.label}</span>
              <span className="md:hidden">{tab.mobileLabel}</span>
            </button>
          ))}
        </div>

        {/* Add User Button */}
        <button
          onClick={() => router.push("/user-management/add")}
          className={cn(
            BUTTON_STYLES.primary.md,
            "text-sm font-semibold text-white px-3 md:px-4"
          )}
        >
          <Plus className="h-5 w-5 md:hidden" />
          <span className="hidden md:inline">Add User</span>
        </button>
      </div>

      {/* Content Area */}
      <Suspense fallback={<CommonTableLoading />}>
        <AllUsers activeTab={activeTab} />
      </Suspense>

      {/* Quick-Add User Panel */}
      <AddUserPanel isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} />
    </div>
  );
}
