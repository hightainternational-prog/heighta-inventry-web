import { redirect } from "next/navigation";

import { MainLayoutClient } from "@/components/layout/MainLayoutClient";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { sidebarData } from "@/data/sidebar";
import { getSession } from "@/lib/authentication";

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

  const filteredSidebarData = sidebarData.filter((item) => {
    if (!item.value) {
      return true;
    }

    return (
      session.user.privileges.includes("all") ||
      session.user.privileges.includes(item.value)
    );
  });

  return (
    <SessionProvider session={session} notifications={notifications}>
      <MainLayoutClient initialSidebarData={filteredSidebarData}>
        {children}
      </MainLayoutClient>
    </SessionProvider>
  );
}
