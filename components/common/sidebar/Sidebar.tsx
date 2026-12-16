"use client";

import React, { useState } from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuHeader,
  SidebarMenuItem,
  SidebarMenuSub,
} from "@/components/ui/sidebar-menu";
import type { SidebarNavItem } from "@/data/sidebar";
import { clearAuthData } from "@/hooks/api/auth/useAuth";
import { logout } from "@/lib/authentication";
import { cn } from "@/lib/utils";

import Logo from "../Logo";

interface SidebarProps {
  filteredSidebarData: SidebarNavItem[];
}

export default function Sidebar({ filteredSidebarData }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    clearAuthData();
    await logout();
    router.push("/sign-in");
  };

  const allUrls = filteredSidebarData.flatMap(
    (item) =>
      item.children?.map((child) => child.url).filter(Boolean) ??
      (item.url ? [item.url] : [])
  ) as string[];

  const isLinkActive = (url?: string) => {
    if (!url) return false;
    if (pathname === url) return true;

    if (pathname.startsWith(url + "/") || pathname.startsWith(url + "?")) {
      const hasMoreSpecificMatch = allUrls.some(
        (other) =>
          other !== url &&
          other.startsWith(url + "/") &&
          (pathname === other ||
            pathname.startsWith(other + "/") ||
            pathname.startsWith(other + "?"))
      );

      return !hasMoreSpecificMatch;
    }

    return false;
  };

  const renderNavItem = (item: SidebarNavItem) => {
    switch (item.type) {
      case "header":
        return collapsed ? null : (
          <SidebarMenuHeader key={item.id}>{item.title}</SidebarMenuHeader>
        );

      case "sub": {
        const isSubActive =
          isLinkActive(item.url) ||
          Boolean(item.children?.some((child) => isLinkActive(child.url)));

        if (collapsed) {
          return (
            <SidebarMenuItem key={item.id}>
              <Link href={item.url || "/settings/locations"} prefetch={false}>
                <SidebarMenuButton
                  level="main"
                  icon={item.icon}
                  active={isSubActive}
                  collapsed={true}
                >
                  {item.title}
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          );
        }

        return (
          <Collapsible key={item.id} defaultOpen={isSubActive}>
            <SidebarMenuItem>
              <CollapsibleTrigger className="group w-full">
                <SidebarMenuButton
                  level="main"
                  icon={item.icon}
                  hasSubMenu={true}
                  active={pathname === item.url}
                  className="group-data-[state=open]:bg-white/10"
                >
                  {item.title}
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.children?.map((child) => (
                    <SidebarMenuItem key={child.id}>
                      <Link href={child.url!} prefetch={false}>
                        <SidebarMenuButton
                          level="sub"
                          icon={child.icon}
                          active={isLinkActive(child.url)}
                          count={child.count}
                        >
                          {child.title}
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        );
      }

      case "link":
      default:
        return (
          <SidebarMenuItem key={item.id}>
            <Link href={item.url!} prefetch={false}>
              <SidebarMenuButton
                level="main"
                icon={item.icon}
                active={isLinkActive(item.url)}
                collapsed={collapsed}
                count={item.count}
              >
                {item.title}
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        );
    }
  };

  return (
    <aside
      className={cn(
        "no-print hidden shrink-0 bg-[#0D3C75] text-white transition-all duration-200 lg:block border-r border-[#092C57]",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div className="flex h-full max-h-screen flex-col">
        {/* Top Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-white/15 px-4",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          <Link href="/dashboard" className="flex items-center overflow-hidden">
            <Logo disableLink collapsed={collapsed} darkSurface />
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-blue-200/80 hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-white/10 py-2">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="flex h-7 w-7 items-center justify-center rounded-md text-blue-200/80 hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <ScrollArea className="flex-1">
          <SidebarMenu className={cn("py-3", collapsed ? "px-2" : "px-3")}>
            {filteredSidebarData.map(renderNavItem)}
          </SidebarMenu>
        </ScrollArea>

        {/* Footer Logout */}
        <div className="mt-auto border-t border-white/15 p-3">
          <Button
            variant="ghost"
            onClick={handleLogout}
            title={collapsed ? "Log out" : undefined}
            className={cn(
              "w-full h-9 text-slate-200 hover:bg-white/10 hover:text-white",
              collapsed ? "justify-center px-0" : "justify-start gap-2.5 px-3"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0 text-blue-200/85" />
            {!collapsed && <span className="text-sm font-medium">Log out</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
}
