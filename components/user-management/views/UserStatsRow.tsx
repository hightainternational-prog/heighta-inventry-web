"use client";

import React from "react";

import { cn } from "@/lib/utils";

// ===== TYPES =====

interface UserStatCardProps {
  title: string;
  value: string | number;
  className?: string;
}

// ===== STAT CARD =====

function UserStatCard({ title, value, className }: UserStatCardProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-1 px-4", className)}>
      {/* Title */}
      <span className="text-center font-sans text-[14px] font-normal leading-[20px] text-[#314158] dark:text-slate-400">
        {title}
      </span>
      {/* Value */}
      <span className="text-center font-sans text-[18px] font-semibold leading-[30px] text-[#020618] dark:text-slate-100">
        {value}
      </span>
    </div>
  );
}

// ===== STATS DATA =====

interface UserStatsRowProps {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  pendingUsers: number;
}

// ===== COMPONENT =====

export function UserStatsRow({
  totalUsers,
  activeUsers,
  inactiveUsers,
  pendingUsers,
}: UserStatsRowProps) {
  const statsData = [
    { title: "All Users", value: totalUsers },
    { title: "Active", value: activeUsers },
    { title: "Inactive", value: inactiveUsers },
    { title: "Pending", value: pendingUsers },
  ];

  return (
    <div className="w-full rounded-[8px] border border-[#E2E8F0] dark:border-slate-700 bg-transparent">
      {/* Desktop: Flex layout - all columns in a row */}
      <div className="hidden items-center justify-between py-3 lg:flex">
        {statsData.map((stat, index) => (
          <React.Fragment key={stat.title}>
            <UserStatCard
              title={stat.title}
              value={stat.value}
              className="flex-1"
            />
            {/* Divider - not after last item */}
            {index < statsData.length - 1 && (
              <div className="h-[60px] w-px bg-[#E2E8F0] dark:bg-slate-700" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Tablet: 4-column grid */}
      <div className="hidden md:grid md:grid-cols-4 lg:hidden">
        {statsData.map((stat, index) => (
          <div
            key={stat.title}
            className={`py-3 ${index !== 0 ? "border-l border-[#E2E8F0] dark:border-slate-700" : ""}`}
          >
            <UserStatCard title={stat.title} value={stat.value} />
          </div>
        ))}
      </div>

      {/* Mobile: 2 columns */}
      <div className="md:hidden">
        <div className="grid grid-cols-2">
          {statsData.map((stat, index) => (
            <div
              key={stat.title}
              className={cn(
                "py-3",
                index % 2 !== 0 && "border-l border-[#E2E8F0] dark:border-slate-700",
                index >= 2 && "border-t border-[#E2E8F0] dark:border-slate-700"
              )}
            >
              <UserStatCard title={stat.title} value={stat.value} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
