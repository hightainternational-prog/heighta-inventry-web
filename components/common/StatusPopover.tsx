"use client";

import * as React from "react";

import { ChevronDown } from "lucide-react";


import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface StatusOption {
  value: string;
  label?: string;
  icon?: React.ReactNode;
  bg: string;
  text: string;
}

interface StatusPopoverProps {
  value: string;
  onValueChange?: (value: string) => void;
  options: StatusOption[];
  className?: string;
  readOnly?: boolean;
}

export function StatusPopover({
  value,
  onValueChange,
  options,
  className,
  readOnly = false,
}: StatusPopoverProps) {
  const [open, setOpen] = React.useState(false);

  const selectedOption = options.find((opt) => opt.value === value) || options[0]; // Fallback?

  if (!selectedOption) return null;

  const Chip = ({ option, onClick }: { option: StatusOption; onClick?: () => void }) => (
    <div
      onClick={onClick}
      className={cn(
        "inline-flex h-[24px] cursor-pointer items-center justify-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-all",
        "shadow-[0_1px_2px_0_rgba(16,24,40,0.05)]", // Shadow from spec
        className
      )}
      style={{
        fontFamily: "Inter",
        backgroundColor: option.bg,
        color: option.text,
      }}
    >
      {option.icon}
      <span>{option.label || option.value}</span>
      {!readOnly && <ChevronDown className="h-3.5 w-3.5 opacity-50" />}
    </div>
  );

  if (readOnly) {
    return <Chip option={selectedOption} />;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="outline-none ring-0 focus:ring-0">
           <Chip option={selectedOption} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-fit min-w-[140px] p-1 z-[99999999]" align="center">
        <div className="flex flex-col gap-1">
          {options.map((option) => (
            <div
              key={option.value}
              className={cn(
                "flex cursor-pointer items-center justify-center rounded-md px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800",
                value === option.value && "bg-slate-50 dark:bg-slate-800"
              )}
              onClick={() => {
                onValueChange?.(option.value);
                setOpen(false);
              }}
            >
               <div
                  className="flex w-full items-center justify-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: option.bg,
                    color: option.text,
                  }}
               >
                 {option.icon && <span className="scale-75">{option.icon}</span>}
                 {option.label || option.value}
               </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
