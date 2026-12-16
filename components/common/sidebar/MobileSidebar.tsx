"use client";

import { useState } from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { LogOut, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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

import Logo from "../Logo";

interface MobileSidebarProps {
  filteredSidebarData: SidebarNavItem[];
}

export default function MobileSidebar({ filteredSidebarData }: MobileSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleLinkClick = () => setIsOpen(false);

  const handleLogout = async () => {
    setIsOpen(false);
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
        return <SidebarMenuHeader key={item.id}>{item.title}</SidebarMenuHeader>;

      case "sub":
        return (
          <Collapsible
            key={item.id}
            defaultOpen={
              isLinkActive(item.url) ||
              item.children?.some((child) => isLinkActive(child.url))
            }
          >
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
                      <Link
                        href={child.url!}
                        onClick={handleLinkClick}
                        prefetch={false}
                      >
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

      case "link":
      default:
        return (
          <SidebarMenuItem key={item.id}>
            <Link href={item.url!} onClick={handleLinkClick} prefetch={false}>
              <SidebarMenuButton
                level="main"
                icon={item.icon}
                active={isLinkActive(item.url)}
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
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 lg:hidden">
          <Menu className="h-5 w-5 text-[#1A2233] dark:text-slate-100" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="flex w-[264px] flex-col p-0 bg-[#0D3C75] text-white border-r border-[#092C57] z-50 h-full overflow-hidden"
      >
        <SheetHeader className="px-4 py-3 border-b border-white/15 h-16 flex justify-center">
          <div className="flex w-full items-center justify-between">
            <SheetTitle asChild>
              <Link href="/dashboard" onClick={handleLinkClick}>
                <Logo disableLink darkSurface />
              </Link>
            </SheetTitle>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-blue-200 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <SidebarMenu className="px-3 py-4">
            {filteredSidebarData.map(renderNavItem)}
          </SidebarMenu>
        </ScrollArea>

        <div className="mt-auto border-t border-white/15 p-3">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start gap-2.5 px-3 h-9 text-slate-200 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4 text-blue-200/85" />
            <span className="text-sm font-medium">Log out</span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
