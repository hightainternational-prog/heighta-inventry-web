"use client";

import React from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowLeft, LayoutDashboard, Ghost } from "lucide-react";

import { cn } from "@/lib/utils";
import { BUTTON_STYLES } from "@/lib/constants/theme";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4">
      {/* Ghost Icon */}
      <div className="flex h-40 w-40 items-center justify-center rounded-full bg-muted">
        <Ghost className="h-20 w-20 text-muted-foreground" strokeWidth={1} />
      </div>
      
      {/* Content */}
      <div className="mt-8 flex flex-col items-center gap-8 text-center max-w-[600px]">
        <div className="flex flex-col gap-3">
          <h1 className="font-inter text-[32px] font-bold leading-[40px] text-foreground md:text-[48px] md:leading-[56px] tracking-tight">
            Page Not Found
          </h1>
          <p className="font-inter text-[16px] font-normal leading-[24px] text-muted-foreground md:text-[18px]">
            We couldn&apos;t find the page you were looking for. It might have been removed, renamed, or didn&apos;t exist in the first place.
          </p>
        </div>

        <div className="flex w-full flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => router.back()}
            className={cn(BUTTON_STYLES.outline.md, "w-full sm:w-auto min-w-[160px] font-inter")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </button>
          
          <Link
            href="/dashboard"
            className={cn(BUTTON_STYLES.primary.md, "w-full sm:w-auto min-w-[160px] font-inter")}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
