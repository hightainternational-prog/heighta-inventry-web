"use client";

import * as React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { sidebarData } from "@/data/sidebar";

const formatBreadcrumbSegment = (segment: string): string => {
  if (segment === "new") return "New";
  if (segment === "edit") return "Edit";

  return segment
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export default function DynamicBreadcrumb() {
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter(Boolean);

  const findLinkWithParent = (url: string) => {
    for (const item of sidebarData) {
      if (item.type === "sub" && item.children) {
        for (const child of item.children) {
          if (child.url === url) {
            return { parentTitle: item.title, linkTitle: child.title };
          }
        }
      }

      if (item.type === "link" && item.url === url) {
        return { parentTitle: undefined, linkTitle: item.title };
      }
    }

    return undefined;
  };

  const exactMatch = findLinkWithParent(pathname);

  if (exactMatch) {
    const { parentTitle, linkTitle } = exactMatch;
    const labels = parentTitle ? [parentTitle, linkTitle] : [linkTitle];

    return (
      <Breadcrumb className="hidden sm:flex">
        <BreadcrumbList className="text-xs">
          {labels.map((label, index) => {
            const isLast = index === labels.length - 1;

            return (
              <React.Fragment key={label}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {label}
                    </BreadcrumbPage>
                  ) : (
                    <span className="text-xs text-slate-400">{label}</span>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  return (
    <Breadcrumb className="hidden sm:flex">
      <BreadcrumbList className="text-xs">
        {pathSegments.map((segment, index) => {
          const href = "/" + pathSegments.slice(0, index + 1).join("/");
          const isLast = index === pathSegments.length - 1;
          const formattedSegment = formatBreadcrumbSegment(segment);

          return (
            <React.Fragment key={href}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {formattedSegment}
                  </BreadcrumbPage>
                ) : (
                  <Link
                    href={href}
                    className="text-xs text-slate-400 hover:text-[var(--brand-primary)]"
                  >
                    {formattedSegment}
                  </Link>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
