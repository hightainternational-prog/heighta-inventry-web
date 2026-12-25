"use client";

import React from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  PRIVILEGE_LABELS,
  type AdminPrivilege,
} from "@/types/dto/admin.dto";

interface PrivilegePickerProps {
  availablePrivileges: AdminPrivilege[];
  allPrivileges: boolean;
  selectedPrivileges: AdminPrivilege[];
  onAllPrivilegesChange: (checked: boolean) => void;
  onPrivilegesChange: (privileges: AdminPrivilege[]) => void;
  disabled?: boolean;
}

export function PrivilegePicker({
  availablePrivileges,
  allPrivileges,
  selectedPrivileges,
  onAllPrivilegesChange,
  onPrivilegesChange,
  disabled = false,
}: PrivilegePickerProps) {
  const toggleSection = (section: AdminPrivilege, checked: boolean) => {
    if (checked) {
      if (!selectedPrivileges.includes(section)) {
        onPrivilegesChange([...selectedPrivileges, section]);
      }
    } else {
      onPrivilegesChange(selectedPrivileges.filter((p) => p !== section));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-lg border border-[#E3E8F0] dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-800/60 p-3">
        <div>
          <p className="text-sm font-medium text-[#1A2233] dark:text-slate-100">
            All sections
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Grant unrestricted access to every inventory and admin module.
          </p>
        </div>
        <Switch
          checked={allPrivileges}
          disabled={disabled}
          onCheckedChange={onAllPrivilegesChange}
        />
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-2 sm:grid-cols-2 rounded-lg border border-[#E3E8F0] dark:border-slate-700 p-3 max-h-60 overflow-y-auto",
          (allPrivileges || disabled) && "opacity-60"
        )}
      >
        {availablePrivileges.map((priv) => {
          const isChecked = allPrivileges || selectedPrivileges.includes(priv);

          return (
            <label
              key={priv}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                allPrivileges || disabled
                  ? "cursor-not-allowed"
                  : "cursor-pointer hover:bg-[#EBF3FC] dark:hover:bg-slate-800"
              )}
            >
              <Checkbox
                checked={isChecked}
                disabled={allPrivileges || disabled}
                onCheckedChange={(checked) =>
                  toggleSection(priv, Boolean(checked))
                }
                className="data-[state=checked]:bg-[var(--brand-primary)] data-[state=checked]:border-[var(--brand-primary)]"
              />
              <span className="text-[#1A2233] dark:text-slate-200">
                {PRIVILEGE_LABELS[priv] || priv}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
