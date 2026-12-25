import { redirect } from "next/navigation";

import { MainLayoutClient } from "@/components/layout/MainLayoutClient";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { sidebarData, type SidebarNavItem } from "@/data/sidebar";
import { getSession } from "@/lib/authentication";
import { userCanAccess } from "@/lib/constants/privileges";
import type { AdminPrivilege } from "@/types/dto/admin.dto";

function filterSidebarByPrivileges(
  items: SidebarNavItem[],
  user: { allPrivileges?: boolean; privileges?: string[] }
): SidebarNavItem[] {
  return items.reduce<SidebarNavItem[]>((acc, item) => {
    if (item.type === "sub" && item.children) {
      const visibleChildren = filterSidebarByPrivileges(item.children, user);

      if (visibleChildren.length > 0) {
        acc.push({ ...item, children: visibleChildren });
      }

      return acc;
    }

    if (!item.value || item.value === "settings") {
      acc.push(item);

      return acc;
    }

    if (userCanAccess(user, item.value as AdminPrivilege)) {
      acc.push(item);
    }

    return acc;
  }, []);
}

export default async function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const notifications: any[] = [];
  const filteredSidebarData = filterSidebarByPrivileges(sidebarData, session.user);

  return (
    <SessionProvider session={session} notifications={notifications}>
      <MainLayoutClient initialSidebarData={filteredSidebarData}>
        {children}
      </MainLayoutClient>
    </SessionProvider>
  );
}
