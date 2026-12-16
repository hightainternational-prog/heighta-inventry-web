import React from "react";

import Image from "next/image";
import Link from "next/link";

import { COMPANY_INFO } from "@/lib/config/company";
import { templateConfig } from "@/lib/config/template.config";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  disableLink?: boolean;
  collapsed?: boolean;
  darkSurface?: boolean;
}

const Logo = ({
  className,
  disableLink = false,
  collapsed = false,
  darkSurface = false,
}: LogoProps) => {
  const logoContent = (
    <>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
        <Image
          src={templateConfig.logos.desktop}
          alt={`${COMPANY_INFO.shortName} Logo`}
          width={28}
          height={28}
          className="h-7 w-7 object-contain"
          priority
        />
      </div>
      {!collapsed && (
        <div className="flex flex-col justify-center overflow-hidden">
          <span
            className={cn(
              "truncate whitespace-nowrap text-sm font-semibold leading-5",
              darkSurface
                ? "text-white"
                : "text-[#1A2233] dark:text-slate-50"
            )}
          >
            {COMPANY_INFO.shortName}
          </span>
          <span
            className={cn(
              "truncate whitespace-nowrap text-[11px] font-normal leading-4",
              darkSurface ? "text-blue-200/80" : "text-slate-500 dark:text-slate-400"
            )}
          >
            Chemical Inventory
          </span>
        </div>
      )}
    </>
  );

  if (disableLink) {
    return <div className={cn("flex items-center gap-2.5", className)}>{logoContent}</div>;
  }

  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2.5", className)}>
      {logoContent}
    </Link>
  );
};

export default Logo;
