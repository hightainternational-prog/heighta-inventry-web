"use client";

import React, { useEffect, useState } from "react";

import Link from "next/link";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "@/hooks/api/auth/useAuth";
import { useSecureCredentials } from "@/hooks/useSecureCredentials";
import { AUTH_INPUT, AUTH_TYPOGRAPHY, BUTTON_STYLES } from "@/lib/constants/theme";
import { cn } from "@/lib/utils";
import type { LoginRequest } from "@/types/dto/auth.dto";
import { loginRequestSchema } from "@/types/dto/auth.dto";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: performLogin, isPending } = useLoginMutation();

  const {
    isRemembered,
    setIsRemembered,
    saveCredentials,
    clearCredentials,
    loadCredentials,
  } = useSecureCredentials();

  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginRequestSchema),
    defaultValues: {
      username: "",
      password: "",
    },
    mode: "onChange",
  });

  const { isSubmitting } = form.formState;

  useEffect(() => {
    const loadSavedCredentials = async () => {
      const credentials = await loadCredentials();

      if (credentials) {
        form.reset({
          username: credentials.email,
          password: credentials.password,
        });
        setIsRemembered(true);
      }
    };

    loadSavedCredentials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (values: LoginRequest) => {
    if (isRemembered) {
      saveCredentials({ email: values.username, password: values.password });
    } else {
      clearCredentials();
    }

    performLogin({ ...values, rememberMe: isRemembered });
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col items-center justify-center gap-1">
        <h1 className={AUTH_TYPOGRAPHY.title}>Sign In</h1>
        <p className={AUTH_TYPOGRAPHY.subtitle}>
          Enter your username and password to access inventory
        </p>
      </div>

      <Form {...form}>
        <form className="flex flex-col space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex flex-col space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-1">
                  <label className={AUTH_TYPOGRAPHY.label}>
                    Username <span className={AUTH_TYPOGRAPHY.required}>*</span>
                  </label>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="e.g. admin"
                      autoComplete="username"
                      className={cn(
                        AUTH_INPUT.base,
                        AUTH_INPUT.placeholder,
                        fieldState.error && AUTH_INPUT.error
                      )}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-1">
                  <label className={AUTH_TYPOGRAPHY.label}>
                    Password <span className={AUTH_TYPOGRAPHY.required}>*</span>
                  </label>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className={cn(
                          AUTH_INPUT.base,
                          AUTH_INPUT.placeholder,
                          "pr-10",
                          fieldState.error && AUTH_INPUT.error
                        )}
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        {showPassword ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="rememberMe"
                checked={isRemembered}
                onCheckedChange={(checked) => setIsRemembered(Boolean(checked))}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 data-[state=checked]:bg-[var(--brand-primary)] data-[state=checked]:border-[var(--brand-primary)]"
              />
              <label
                htmlFor="rememberMe"
                className="cursor-pointer text-sm font-medium leading-5 text-[#1A2233] dark:text-slate-200"
              >
                Remember me
              </label>
            </div>
            <Link
              href="/forgot-password"
              className="text-sm font-medium leading-5 text-[var(--brand-primary)] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || isPending}
            className={cn(BUTTON_STYLES.primary.full, "w-full")}
          >
            {isSubmitting || isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>

          {!process.env.NEXT_PUBLIC_API_URL && !process.env.NEXT_PUBLIC_API_BASE_URL && (
            <p className="rounded-md bg-[#EBF3FC] dark:bg-slate-800 px-3 py-2 text-center text-xs text-[#0D3C75] dark:text-slate-300">
              Demo Mode: Enter any username and password (e.g. <span className="font-semibold">admin</span> / <span className="font-semibold">admin123</span>).
            </p>
          )}
        </form>
      </Form>
    </div>
  );
}
