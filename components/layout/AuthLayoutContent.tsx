"use client";

import React from "react";

import Image from "next/image";

import { COMPANY_INFO } from "@/lib/config/company";

export default function AuthLayoutContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#F6F8FB] dark:bg-slate-950">
      {/* Left Brand Panel (Desktop) — primary-dark (#0D3C75) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#0D3C75] text-white p-12 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, #A4C414 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, #1565C0 0%, transparent 70%)" }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/95 p-1.5 shadow-sm">
            <Image
              src={COMPANY_INFO.logoPath}
              alt={COMPANY_INFO.name}
              width={40}
              height={40}
              className="object-contain"
              priority
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A4C414]">
              Chemical Inventory System
            </p>
            <p className="text-sm font-medium text-white/90">{COMPANY_INFO.shortName}</p>
          </div>
        </div>

        <div className="relative z-10 my-auto flex flex-col items-center text-center max-w-md mx-auto">
          <div className="mb-6 flex h-36 w-36 items-center justify-center rounded-2xl bg-white p-4 shadow-lg">
            <Image
              src={COMPANY_INFO.logoPath}
              alt={COMPANY_INFO.name}
              width={116}
              height={116}
              className="object-contain"
              priority
            />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-wide text-white uppercase">
            {COMPANY_INFO.name}
          </h1>
          <div className="my-3 h-[2px] w-24 bg-[#A4C414]" />
          <p className="text-base font-medium text-blue-100">{COMPANY_INFO.tagline}</p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-blue-100/80">
          <span>{COMPANY_INFO.address}</span>
          <span>PV No: {COMPANY_INFO.pvNo}</span>
        </div>
      </div>

      {/* Right Login Card Section */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        {/* Mobile Header (Logo above card) */}
        <div className="mb-6 flex flex-col items-center text-center lg:hidden">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-xl bg-white p-2 shadow-sm border border-[#E3E8F0]">
            <Image
              src={COMPANY_INFO.logoPath}
              alt={COMPANY_INFO.name}
              width={48}
              height={48}
              className="object-contain"
              priority
            />
          </div>
          <h2 className="font-serif text-base font-bold text-[#0D3C75] dark:text-white uppercase">
            {COMPANY_INFO.name}
          </h2>
          <p className="text-xs text-muted-foreground">{COMPANY_INFO.tagline}</p>
        </div>

        <div className="w-full max-w-md rounded-xl border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
