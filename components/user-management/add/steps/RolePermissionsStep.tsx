"use client";

import React, { useEffect } from "react";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { cn } from "@/lib/utils";
import {
  rolePermissionsSchema,
  type RolePermissionsValues,
} from "@/schemas/user.schema";
import { useUserFormStore } from "@/store/userFormStore";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { AUTH_TYPOGRAPHY, AUTH_INPUT } from "@/lib/constants/theme";

import {
  USER_ROLE_OPTIONS,
  USER_DEPARTMENT_OPTIONS,
  USER_PERMISSION_OPTIONS,
} from "@/data/users";

interface RolePermissionsStepProps {
  onNext?: () => void;
}

export function RolePermissionsStep({ onNext }: RolePermissionsStepProps) {
  const { rolePermissions, setRolePermissions } = useUserFormStore();

  const form = useForm<RolePermissionsValues>({
    resolver: zodResolver(rolePermissionsSchema),
    defaultValues: rolePermissions as RolePermissionsValues,
  });

  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = form;

  // Auto-save to store on every field change
  useEffect(() => {
    const subscription = watch((data) => {
      setRolePermissions(data as Partial<RolePermissionsValues>);
    });

    return () => subscription.unsubscribe();
  }, [watch, setRolePermissions]);

  const onSubmit = (data: RolePermissionsValues) => {
    setRolePermissions(data);
    onNext?.();
  };

  const FieldLabel = ({
    children,
    required = false,
  }: {
    children: React.ReactNode;
    required?: boolean;
  }) => (
    <Label className={cn(AUTH_TYPOGRAPHY.label, "mb-1.5 block")}>
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </Label>
  );

  const FieldError = ({ message }: { message?: string }) => {
    if (!message) return null;

    return <p className="text-xs text-red-500 mt-1">{message}</p>;
  };

  return (
    <div className="space-y-6">
      <form
        id="active-step-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Role */}
          <div className="space-y-1">
            <FieldLabel required>Role</FieldLabel>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger
                    className={cn(
                      AUTH_INPUT.base,
                      "data-[placeholder]:text-[#90A1B9] data-[placeholder]:italic",
                      errors.role && AUTH_INPUT.error
                    )}
                  >
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLE_OPTIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.role?.message} />
          </div>

          {/* Department */}
          <div className="space-y-1">
            <FieldLabel required>Department</FieldLabel>
            <Controller
              name="department"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger
                    className={cn(
                      AUTH_INPUT.base,
                      "data-[placeholder]:text-[#90A1B9] data-[placeholder]:italic",
                      errors.department && AUTH_INPUT.error
                    )}
                  >
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_DEPARTMENT_OPTIONS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.department?.message} />
          </div>

          {/* Permissions */}
          <div className="space-y-1">
            <FieldLabel required>Permissions</FieldLabel>
            <Controller
              name="permissions"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  options={USER_PERMISSION_OPTIONS}
                  value={field.value || []}
                  onChange={field.onChange}
                  placeholder="Select permissions"
                  error={!!errors.permissions}
                />
              )}
            />
            <FieldError message={errors.permissions?.message} />
          </div>

          {/* Bio — full width */}
          <div className="col-span-1 md:col-span-2 lg:col-span-3 space-y-1">
            <FieldLabel>Bio</FieldLabel>
            <Controller
              name="bio"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Write a short bio about this user..."
                  preset="standard"
                  minHeight="150px"
                />
              )}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
