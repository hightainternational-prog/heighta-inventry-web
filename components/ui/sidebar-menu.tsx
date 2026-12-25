import * as React from "react";

import {
  ArrowLeftRight,
  Boxes,
  Building2,
  ChevronRight,
  Factory,
  FlaskConical,
  LayoutDashboard,
  MapPin,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  TrendingUp,
  Users,
} from "lucide-react";

import type { SidebarIconName } from "@/data/sidebar";
import { SIDEBAR_NAV } from "@/lib/constants/theme";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<SidebarIconName, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  items: Package,
  stock: Boxes,
  purchases: ShoppingCart,
  sales: TrendingUp,
  transfers: ArrowLeftRight,
  convert: RefreshCw,
  production: Factory,
  suppliers: Building2,
  customers: Users,
  settings: Settings,
  locations: MapPin,
  brands: Tag,
  chemicals: FlaskConical,
  admins: ShieldCheck,
};

const SidebarMenu = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <nav ref={ref} className={cn("grid items-start gap-1", className)} {...props} />
  )
);

SidebarMenu.displayName = "SidebarMenu";

const SidebarMenuItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("", className)} {...props} />
);

SidebarMenuItem.displayName = "SidebarMenuItem";

const SidebarMenuSub = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative grid pl-7 pt-1 gap-1",
        "before:absolute before:left-4 before:top-0 before:h-full before:w-px before:bg-white/15",
        className
      )}
      {...props}
    />
  )
);

SidebarMenuSub.displayName = "SidebarMenuSub";

const SidebarMenuHeader = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "px-3 pt-4 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-200/60",
      className
    )}
    {...props}
  />
));

SidebarMenuHeader.displayName = "SidebarMenuHeader";

interface SidebarButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: SidebarIconName;
  count?: number;
  hasSubMenu?: boolean;
  active?: boolean;
  disabled?: boolean;
  collapsed?: boolean;
  level?: "main" | "sub";
}

const SidebarMenuButton = React.forwardRef<HTMLDivElement, SidebarButtonProps>(
  (
    {
      className,
      icon,
      children,
      active,
      disabled,
      count,
      hasSubMenu,
      collapsed = false,
      level,
      ...props
    },
    ref
  ) => {
    const IconComponent = icon ? ICON_MAP[icon] : null;

    return (
      <div
        ref={ref}
        title={collapsed && typeof children === "string" ? children : undefined}
        className={cn(
          SIDEBAR_NAV.base,
          collapsed && "justify-center px-2",
          "transition-all duration-150 ease-out",
          disabled
            ? SIDEBAR_NAV.disabled
            : active
              ? SIDEBAR_NAV.active
              : SIDEBAR_NAV.default,
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "flex items-center gap-2.5 overflow-hidden",
            collapsed ? "justify-center" : "flex-[1_0_0]"
          )}
        >
          {IconComponent && (
            <IconComponent
              className={cn(
                SIDEBAR_NAV.icon,
                active ? "text-[var(--brand-accent)]" : "text-blue-200/85"
              )}
            />
          )}
          {!collapsed && <span className={SIDEBAR_NAV.text}>{children}</span>}
        </div>

        {!collapsed && count !== undefined && (
          <span className={active ? SIDEBAR_NAV.badge.active : SIDEBAR_NAV.badge.default}>
            {count}
          </span>
        )}

        {!collapsed && level === "main" && hasSubMenu && (
          <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-blue-200/70 transition-transform duration-200 group-data-[state=open]:rotate-90" />
        )}
      </div>
    );
  }
);

SidebarMenuButton.displayName = "SidebarMenuButton";

export {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuHeader,
};
