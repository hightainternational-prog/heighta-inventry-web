"use client";

import React from "react";

import { usePathname, useRouter } from "next/navigation";

import { ChevronDown, LogOut, User as UserIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/components/providers/SessionProvider";
import type { SidebarNavItem } from "@/data/sidebar";
import { clearAuthData } from "@/hooks/api/auth/useAuth";
import { logout } from "@/lib/authentication";

import DynamicBreadcrumb from "../DynamicBreadcrumb";
import MobileSidebar from "../sidebar/MobileSidebar";
import ThemeToggle from "../ThemeToggle";

export interface NavbarProps {
  filteredSidebarData: SidebarNavItem[];
}

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/items": "Items",
  "/stock": "Stock",
  "/purchases": "Purchases",
  "/sales": "Sales",
  "/transfers": "Transfers",
  "/convert": "Convert",
  "/production": "Production (BOM)",
  "/suppliers": "Suppliers",
  "/customers": "Customers",
  "/settings": "Settings",
  "/settings/locations": "Locations",
  "/settings/brands": "Brands",
  "/settings/chemicals": "Chemicals",
  "/admins": "Admins & Privileges",
};

function resolvePageTitle(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];

  const base = "/" + pathname.split("/").filter(Boolean)[0];

  return ROUTE_TITLES[base] || "Inventory";
}

const Navbar: React.FC<NavbarProps> = ({ filteredSidebarData }) => {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();

  const pageTitle = resolvePageTitle(pathname);
  const userName = session?.user?.name || "Admin";

  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    clearAuthData();
    await logout();
    router.push("/sign-in");
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-950 px-4 md:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <div className="lg:hidden">
          <MobileSidebar filteredSidebarData={filteredSidebarData} />
        </div>

        <div className="flex flex-col min-w-0">
          <h2 className="truncate text-sm font-semibold text-[#1A2233] dark:text-slate-100 leading-tight lg:text-base">
            {pageTitle}
          </h2>
          <DynamicBreadcrumb />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-md border border-[#E3E8F0] dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900 px-2.5 py-1.5 text-sm transition-colors hover:bg-[#EBF3FC] dark:hover:bg-slate-800"
            >
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-[#1565C0] text-[11px] font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:inline max-w-[140px] truncate font-medium text-[#1A2233] dark:text-slate-200">
                {userName}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium leading-none">{userName}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {session?.user?.email || "admin@heighta.lk"}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <UserIcon className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-[#C62828] focus:text-[#C62828]"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Navbar;
