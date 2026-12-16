export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "Admin" | "Editor" | "Viewer";
  status: "active" | "inactive" | "pending";
  department: string;
  phone: string;
  bio: string;
  joinedAt: string;
  lastActive: string;
}

export interface UserFormData {
  // Step 1: Basic Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar: string;

  // Step 2: Role & Department
  role: string;
  department: string;
  permissions: string[];
  bio: string;
}
