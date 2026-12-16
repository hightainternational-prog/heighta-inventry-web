"use client";

import React, { useEffect } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { cn } from "@/lib/utils";
import {
  basicInfoSchema,
  type BasicInfoValues,
} from "@/schemas/user.schema";
import { useUserFormStore } from "@/store/userFormStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ImageUpload from "@/components/common/ImageUpload";
import { AUTH_TYPOGRAPHY, AUTH_INPUT } from "@/lib/constants/theme";

interface BasicInfoStepProps {
  onNext?: () => void;
}

export function BasicInfoStep({ onNext }: BasicInfoStepProps) {
  const { basicInfo, setBasicInfo } = useUserFormStore();

  const form = useForm<BasicInfoValues>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: basicInfo as BasicInfoValues,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  // Auto-save to store on every field change
  useEffect(() => {
    const subscription = watch((data) => {
      setBasicInfo(data as Partial<BasicInfoValues>);
    });

    return () => subscription.unsubscribe();
  }, [watch, setBasicInfo]);

  const onSubmit = (data: BasicInfoValues) => {
    setBasicInfo(data);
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
          {/* First Name */}
          <div className="space-y-1">
            <FieldLabel required>First Name</FieldLabel>
            <Input
              {...register("firstName")}
              className={cn(
                AUTH_INPUT.base,
                AUTH_INPUT.placeholder,
                errors.firstName && AUTH_INPUT.error
              )}
              placeholder="eg: Alice"
            />
            <FieldError message={errors.firstName?.message} />
          </div>

          {/* Last Name */}
          <div className="space-y-1">
            <FieldLabel required>Last Name</FieldLabel>
            <Input
              {...register("lastName")}
              className={cn(
                AUTH_INPUT.base,
                AUTH_INPUT.placeholder,
                errors.lastName && AUTH_INPUT.error
              )}
              placeholder="eg: Johnson"
            />
            <FieldError message={errors.lastName?.message} />
          </div>

          {/* Email */}
          <div className="space-y-1">
            <FieldLabel required>Email Address</FieldLabel>
            <Input
              type="email"
              {...register("email")}
              className={cn(
                AUTH_INPUT.base,
                AUTH_INPUT.placeholder,
                errors.email && AUTH_INPUT.error
              )}
              placeholder="eg: alice@example.com"
            />
            <FieldError message={errors.email?.message} />
          </div>

          {/* Phone */}
          <div className="space-y-1">
            <FieldLabel>Phone Number</FieldLabel>
            <Input
              type="tel"
              {...register("phone")}
              className={cn(AUTH_INPUT.base, AUTH_INPUT.placeholder)}
              placeholder="eg: +1 (555) 000-0000"
            />
          </div>

          {/* Avatar Upload */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2 space-y-1">
            <FieldLabel>Profile Photo</FieldLabel>
            <ImageUpload
              imageUrl={watch("avatar") || ""}
              setImage={(url) => setValue("avatar", url)}
              removeImage={() => setValue("avatar", "")}
              placeholder="Upload Image Here or drag and drop here"
              className="w-full"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
