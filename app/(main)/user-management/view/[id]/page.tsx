import React from "react";

import UserDetail from "@/components/user-management/view/UserDetail";

interface ViewUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function ViewUserPage({ params }: ViewUserPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6 pt-3 pl-4 pr-6 pb-6">
      <UserDetail userId={id} />
    </div>
  );
}
