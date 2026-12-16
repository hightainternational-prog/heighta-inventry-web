export type SidebarIconName =
  | "dashboard"
  | "items"
  | "stock"
  | "purchases"
  | "sales"
  | "transfers"
  | "convert"
  | "production"
  | "suppliers"
  | "customers"
  | "settings"
  | "locations"
  | "brands"
  | "chemicals";

export type SidebarNavItem = {
  id: number;
  type: "link" | "sub" | "header";
  title: string;
  icon?: SidebarIconName;
  url?: string;
  value?: string;
  children?: SidebarNavItem[];
  count?: number;
  external?: boolean;
};

export const sidebarData: SidebarNavItem[] = [
  {
    id: 1,
    type: "link",
    title: "Dashboard",
    url: "/dashboard",
    icon: "dashboard",
    value: "dashboard",
  },
  {
    id: 2,
    type: "link",
    title: "Items",
    url: "/items",
    icon: "items",
    value: "items",
  },
  {
    id: 3,
    type: "link",
    title: "Stock",
    url: "/stock",
    icon: "stock",
    value: "stock",
  },
  {
    id: 4,
    type: "link",
    title: "Purchases",
    url: "/purchases",
    icon: "purchases",
    value: "purchases",
  },
  {
    id: 5,
    type: "link",
    title: "Sales",
    url: "/sales",
    icon: "sales",
    value: "sales",
  },
  {
    id: 6,
    type: "link",
    title: "Transfers",
    url: "/transfers",
    icon: "transfers",
    value: "transfers",
  },
  {
    id: 7,
    type: "link",
    title: "Convert",
    url: "/convert",
    icon: "convert",
    value: "convert",
  },
  {
    id: 8,
    type: "link",
    title: "Production (BOM)",
    url: "/production",
    icon: "production",
    value: "production",
  },
  {
    id: 9,
    type: "link",
    title: "Suppliers",
    url: "/suppliers",
    icon: "suppliers",
    value: "suppliers",
  },
  {
    id: 10,
    type: "link",
    title: "Customers",
    url: "/customers",
    icon: "customers",
    value: "customers",
  },
  {
    id: 11,
    type: "sub",
    title: "Settings",
    icon: "settings",
    value: "settings",
    url: "/settings",
    children: [
      {
        id: 111,
        type: "link",
        title: "Locations",
        url: "/settings/locations",
        icon: "locations",
        value: "settings.locations",
      },
      {
        id: 112,
        type: "link",
        title: "Brands",
        url: "/settings/brands",
        icon: "brands",
        value: "settings.brands",
      },
      {
        id: 113,
        type: "link",
        title: "Chemicals",
        url: "/settings/chemicals",
        icon: "chemicals",
        value: "settings.chemicals",
      },
    ],
  },
];
