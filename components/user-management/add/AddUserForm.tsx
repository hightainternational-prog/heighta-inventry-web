"use client";

import React, { useState, useMemo } from "react";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

import { ArrowRightCircle } from "lucide-react";

import { BackButton } from "@/components/common/BackButton";
import { DeleteConfirmationModal } from "@/components/common/DeleteConfirmationModal";
import { FormStepper, type StepConfig } from "@/components/common/FormStepper";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BUTTON_STYLES } from "@/lib/constants/theme";
import { useUserFormStore } from "@/store/userFormStore";
import {
  defaultBasicInfoValues,
  defaultRolePermissionsValues,
} from "@/schemas/user.schema";

import { BasicInfoStep } from "@/components/user-management/add/steps/BasicInfoStep";
import { RolePermissionsStep } from "@/components/user-management/add/steps/RolePermissionsStep";

const STEPS: StepConfig[] = [
  { id: 1, label: "Basic Info" },
  { id: 2, label: "Role & Permissions" },
];

export default function AddUserForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { basicInfo, rolePermissions, resetForm } = useUserFormStore();

  const currentStep = Number(searchParams.get("step")) || 1;

  // Track discard-modal state

  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null
  );

  // Check if form has any data filled
  const isFormDirty = useMemo(() => {
    const hasBasicChanges =
      basicInfo.firstName !== defaultBasicInfoValues.firstName ||
      basicInfo.lastName !== defaultBasicInfoValues.lastName ||
      basicInfo.email !== defaultBasicInfoValues.email ||
      (basicInfo.phone !== undefined &&
        basicInfo.phone !== defaultBasicInfoValues.phone) ||
      (basicInfo.avatar !== undefined &&
        basicInfo.avatar !== defaultBasicInfoValues.avatar);

    const hasRoleChanges =
      rolePermissions.role !== defaultRolePermissionsValues.role ||
      rolePermissions.department !== defaultRolePermissionsValues.department ||
      (rolePermissions.permissions &&
        rolePermissions.permissions.length > 0) ||
      (rolePermissions.bio !== undefined &&
        rolePermissions.bio !== defaultRolePermissionsValues.bio);

    return hasBasicChanges || hasRoleChanges;
  }, [basicInfo, rolePermissions]);

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      const params = new URLSearchParams(searchParams.toString());

      params.set("step", (currentStep + 1).toString());
      router.push(`${pathname}?${params.toString()}`);
    } else {
      // Final step — reset and redirect
      resetForm();
      router.push("/user-management");
    }
  };

  const handleDiscard = () => {
    if (isFormDirty) {
      setPendingNavigation("/user-management");
      setShowDiscardModal(true);
    } else {
      resetForm();
      router.push("/user-management");
    }
  };

  const handleBackClick = (href: string) => {
    if (href === "/user-management" && isFormDirty) {
      setPendingNavigation(href);
      setShowDiscardModal(true);
    } else {
      router.push(href);
    }
  };

  const handleConfirmDiscard = () => {
    setShowDiscardModal(false);
    resetForm();

    if (pendingNavigation) {
      router.push(pendingNavigation);
    }
  };

  const handleCancelDiscard = () => {
    setShowDiscardModal(false);
    setPendingNavigation(null);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <BasicInfoStep onNext={handleNext} />;
      case 2:
        return <RolePermissionsStep onNext={handleNext} />;
      default:
        return null;
    }
  };

  const isFirstStep = currentStep === 1;

  const backHref = isFirstStep
    ? "/user-management"
    : `${pathname}?step=${currentStep - 1}`;

  const backLabel = isFirstStep ? "Go to User Management" : "Back";

  return (
    <div
      className="flex flex-col h-full overflow-auto"
      id="user-form-container"
    >
      {/* Sticky Header */}
      <div className="sticky top-0 z-40 bg-white dark:bg-slate-950 shadow-sm">
        <div className="px-4 pt-6 pb-4 md:px-6">
          <BackButton
            href={backHref}
            label={backLabel}
            onClick={() => handleBackClick(backHref)}
          />
        </div>

        <FormStepper
          currentStep={currentStep}
          steps={STEPS}
          scrollContainerId="user-form-container"
        />
      </div>

      {/* Step Content */}
      <div className="flex-1 px-4 pb-20 pt-8 md:px-6">
        {renderStepContent()}
      </div>

      {/* Sticky Footer */}
      <div className="sticky bottom-0 z-50 flex items-center justify-end gap-x-4 bg-white dark:bg-slate-950 px-4 py-4 border-t border-gray-200 dark:border-slate-700 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.025)] md:px-6">
        <Button
          type="button"
          variant="ghost"
          size="default"
          className="text-[#0F172B] dark:text-slate-200 font-semibold"
          onClick={handleDiscard}
        >
          Discard
        </Button>

        {currentStep === STEPS.length && (
          <button
            type="button"
            className={cn(
              BUTTON_STYLES.secondary.md,
              "text-sm font-semibold"
            )}
          >
            Save as Draft
          </button>
        )}

        <button
          type="submit"
          form="active-step-form"
          className={cn(
            currentStep === STEPS.length
              ? cn(BUTTON_STYLES.primary.md, "text-white")
              : cn(
                  BUTTON_STYLES.outline.md,
                  "text-[#0F172B] dark:text-slate-200"
                ),
            "font-semibold text-sm leading-5"
          )}
        >
          {currentStep === STEPS.length ? "Create User" : "Go to Next Step"}
          {currentStep !== STEPS.length && (
            <ArrowRightCircle className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Discard Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={showDiscardModal}
        onClose={handleCancelDiscard}
        onConfirm={handleConfirmDiscard}
        title="Save Your Edits First"
        description="Unsaved changes detected, remember to save your edits before you close!"
        confirmText="Proceed Without Saving"
        cancelText="Save Details"
        cancelAsPrimary
      />
    </div>
  );
}
