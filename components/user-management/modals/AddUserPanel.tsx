"use client";

import React from "react";

import { X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { BUTTON_STYLES } from "@/lib/constants/theme";
import { cn } from "@/lib/utils";

interface AddUserPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Quick-add user slide-over panel (placeholder).
 * Replace the body with a real form when connecting to a backend.
 */
export function AddUserPanel({ isOpen, onClose }: AddUserPanelProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-w-[480px] flex-col gap-6 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 p-6 shadow-lg [&>button]:hidden">
        {/* Header */}
        <div className="flex items-center justify-between">
          <DialogTitle className="text-lg font-semibold text-[#0F172B] dark:text-slate-100">
            Quick Add User
          </DialogTitle>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] dark:border-slate-600 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4 text-[#64748B] dark:text-slate-400" />
          </button>
        </div>

        {/* Body placeholder */}
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#E2E8F0] dark:border-slate-700 py-12">
          <p className="text-sm text-[#62748E] dark:text-slate-400">
            Panel body — wire up your quick-add form here.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] dark:border-slate-700 pt-4">
          <button
            type="button"
            onClick={onClose}
            className={cn(BUTTON_STYLES.secondary.md, "text-sm font-semibold")}
          >
            Cancel
          </button>
          <button
            type="button"
            className={cn(BUTTON_STYLES.primary.md, "text-sm font-semibold text-white")}
          >
            Save User
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
