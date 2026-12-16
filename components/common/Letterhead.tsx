"use client";

import React from "react";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/config/company";

export function Letterhead() {
  return (
    <header className="w-full text-black bg-white">
      <div className="flex items-center gap-4 pb-2">
        {/* Eagle Logo on the left */}
        <div className="shrink-0">
          <img
            src={COMPANY_INFO.logoPath}
            alt={COMPANY_INFO.name}
            className="h-20 w-20 object-contain"
          />
        </div>

        {/* Company name, rules, tagline, PV No on the right */}
        <div className="flex-1 min-w-0">
          <h1 className="text-center font-serif text-xl sm:text-2xl font-extrabold tracking-wide text-[#1565C0] uppercase">
            {COMPANY_INFO.name}
          </h1>
          <div className="mt-1.5 border-t-2 border-black pt-1">
            <p className="text-center font-serif text-sm sm:text-base font-bold text-black">
              {COMPANY_INFO.tagline}
            </p>
            <p className="text-right text-xs font-semibold text-black">
              PV No: {COMPANY_INFO.pvNo}
            </p>
          </div>
          <div className="mt-0.5 border-b-2 border-black" />
        </div>
      </div>

      {/* Bottom address left + email/hotline right */}
      <div className="mt-2 flex flex-wrap items-start justify-between gap-2 text-xs font-semibold text-black border-b border-slate-300 pb-3">
        <div className="leading-snug">
          {COMPANY_INFO.addressLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <div className="text-right leading-snug">
          <div>Email: {COMPANY_INFO.email}</div>
          <div>Hot Line: {COMPANY_INFO.hotline}</div>
        </div>
      </div>
    </header>
  );
}

interface PrintableDocumentProps {
  title: string;
  documentNo: string;
  date: string;
  meta?: { label: string; value: string }[];
  note?: string;
  signatures?: string[];
  children: React.ReactNode;
}

export function PrintableDocument({
  title,
  documentNo,
  date,
  meta = [],
  note,
  signatures = ["Prepared by", "Checked by"],
  children,
}: PrintableDocumentProps) {
  return (
    <div className="print-container mx-auto max-w-4xl rounded-xl border border-[#E3E8F0] bg-white p-6 sm:p-8 text-[#1A2233] shadow-sm">
      <Letterhead />

      {/* Document Title & Metadata */}
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold uppercase tracking-wide text-[#0D3C75]">
            {title}
          </h2>
          <p className="mt-0.5 text-sm font-medium text-slate-700">
            No: <span className="font-semibold text-black">{documentNo}</span>
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="text-slate-600">
            Date: <span className="font-semibold text-black">{date}</span>
          </p>
        </div>
      </div>

      {meta.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-md bg-[#F6F8FB] p-3.5 text-sm border border-[#E3E8F0]">
          {meta.map((m) => (
            <div key={m.label}>
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {m.label}:{" "}
              </span>
              <span className="font-semibold text-[#1A2233]">{m.value || "—"}</span>
            </div>
          ))}
        </div>
      )}

      {/* Items / Content Table */}
      <div className="mt-5">{children}</div>

      {note && (
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
          <span className="font-semibold uppercase text-slate-500">Note: </span>
          {note}
        </div>
      )}

      {/* Signature Area */}
      <div className="mt-12 grid grid-cols-2 gap-10 pt-4">
        {signatures.map((sig) => (
          <div key={sig} className="flex flex-col items-center">
            <div className="w-full border-t border-dashed border-slate-500 pt-1.5 text-center text-xs font-semibold text-slate-700">
              {sig}
            </div>
          </div>
        ))}
      </div>

      {/* Print Page Footer */}
      <div className="print-page-footer mt-8 hidden print:flex items-center justify-between border-t border-slate-200 pt-2 text-[10px] text-slate-500">
        <span>{COMPANY_INFO.name}</span>
        <span className="print-page-number" />
      </div>
    </div>
  );
}

export function PrintButton({ label = "Print / Save PDF" }: { label?: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => window.print()}
      className="no-print border-[#1565C0] text-[#1565C0] hover:bg-[#EBF3FC]"
    >
      <Printer className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}
