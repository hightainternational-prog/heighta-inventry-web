"use client";

import { useEffect } from "react";

import { COMPANY_INFO } from "@/lib/config/company";

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | ${COMPANY_INFO.shortName}`;
  }, [title]);
}
