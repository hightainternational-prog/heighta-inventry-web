"use client";

import React from "react";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

/**
 * Reusable theme toggle button for switching between light and dark mode.
 * Place this component anywhere in the app to allow users to toggle the theme.
 *
 * @example
 * ```tsx
 * <ThemeToggle />
 * <ThemeToggle size="sm" />
 * <ThemeToggle showLabel />
 * <ThemeToggle className="my-custom-class" />
 * ```
 */
export default function ThemeToggle({
  className,
  size = "md",
  showLabel = false,
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const sizeClasses = {
    sm: "h-7 w-7",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  if (showLabel) {
    return (
      <button
        onClick={toggleTheme}
        className={cn(
          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
          className
        )}
        aria-label="Toggle theme"
      >
        <Sun className={cn(iconSizes[size], "rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0")} />
        <Moon className={cn(iconSizes[size], "absolute rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100")} />
        <span className="dark:hidden">Light</span>
        <span className="hidden dark:inline">Dark</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "relative flex items-center justify-center rounded-md transition-colors",
        "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        sizeClasses[size],
        className
      )}
      aria-label="Toggle theme"
    >
      <Sun className={cn(iconSizes[size], "rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0")} />
      <Moon className={cn(iconSizes[size], "absolute rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100")} />
    </button>
  );
}
