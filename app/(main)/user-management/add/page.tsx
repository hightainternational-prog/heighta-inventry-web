import React, { Suspense } from "react";

import AddUserForm from "@/components/user-management/add/AddUserForm";
import CommonTableLoading from "@/components/common/CommonTableLoading";

export default function AddUserPage() {
  return (
    <Suspense fallback={<CommonTableLoading />}>
      <AddUserForm />
    </Suspense>
  );
}
