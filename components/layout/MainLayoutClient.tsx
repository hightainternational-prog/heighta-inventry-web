"use client";

import { useEffect } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ShieldAlert } from "lucide-react";

import Navbar from "@/components/common/navbar/Navbar";
import Sidebar from "@/components/common/sidebar/Sidebar";
import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/button";
import type { SidebarNavItem } from "@/data/sidebar";
import {
  getRequiredPrivilegeForPath,
  userCanAccess,
} from "@/lib/constants/privileges";
import { useAuthStore } from "@/store/authStore";
import { PRIVILEGE_LABELS } from "@/types/dto/admin.dto";

interface MainLayoutClientProps {
  children: React.ReactNode;
  initialSidebarData: SidebarNavItem[];
}

export function MainLayoutClient({
  children,
  initialSidebarData,
}: MainLayoutClientProps) {
  const pathname = usePathname();
  const session = useSession();
  const setUser = useAuthStore((s) => s.setUser);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);

  useEffect(() => {
    if (session?.user) {
      setUser({
        id: session.user.id,
        username: session.user.username || session.user.name,
        email: session.user.email,
        isActive: session.user.isActive ?? true,
        isSuperAdmin: session.user.isSuperAdmin ?? false,
        allPrivileges: session.user.allPrivileges ?? false,
        privileges: session.user.privileges ?? [],
      });
      setAccessToken(session.tokens.accessToken);
    }
  }, [session, setUser, setAccessToken]);

  const requiredPrivilege = getRequiredPrivilegeForPath(pathname);

  const hasAccess = requiredPrivilege
    ? userCanAccess(session?.user, requiredPrivilege)
    : true;

  const firstAccessibleUrl =
    initialSidebarData.find((item) => item.url && item.type === "link")?.url ||
    initialSidebarData.find((item) => item.children?.length)?.children?.[0]?.url ||
    "/dashboard";

  return (
    <div className="fixed inset-0 flex w-full overflow-hidden bg-background">
      <Sidebar filteredSidebarData={initialSidebarData} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar filteredSidebarData={initialSidebarData} />

        <main className="flex-1 overflow-hidden">
          <div className="h-full overflow-auto">
            {hasAccess ? (
              children
            ) : (
              <div className="flex h-full min-h-[420px] items-center justify-center p-6">
                <div className="max-w-md rounded-xl border border-[#E3E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/60 text-[#C62828]">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h1 className="text-lg font-bold text-[#1A2233] dark:text-slate-100">
                      Access Denied
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      You do not have permission to access{" "}
                      <span className="font-semibold text-[#1A2233] dark:text-slate-200">
                        {requiredPrivilege
                          ? PRIVILEGE_LABELS[requiredPrivilege]
                          : "this section"}
                      </span>
                      . Contact a super administrator if you need access.
                    </p>
                  </div>
                  {firstAccessibleUrl !== pathname && (
                    <Button
                      asChild
                      className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)]"
                    >
                      <Link href={firstAccessibleUrl}>Go to Allowed Page</Link>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
