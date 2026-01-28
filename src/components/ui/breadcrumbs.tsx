import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/roles";

export type BreadcrumbItem = {
  label: string;
  href?: string | null;
};

const DEFAULT_ROUTE_MAP: Record<string, string> = {
  Dashboard: "/dashboard",
  Users: "/users",
  "User Management": "/users",
  Drivers: "/drivers",
  Routes: "/routes",
  "Routes Management": "/routes",
};

const VP_OPS_ROUTE_MAP: Record<string, string> = {
  Dashboard: "/vpops-admin/dashboard",
  "Site Details": "/vpops-admin/dashboard", // Link back to dashboard since we don't have a direct site details list
  Users: "/vpops-admin/users",
  Drivers: "/vpops-admin/drivers",
  Routes: "/vpops-admin/routes",
  "Routes Management": "/vpops-admin/routes",
};

type BreadcrumbsProps = {
  /**
   * The legacy title format used across the app, e.g. "Drivers / Driver Details"
   */
  title?: string;
  /**
   * Optional explicit items (overrides `title` when provided).
   */
  items?: BreadcrumbItem[];
  /**
   * Optional mapping to make segments linkable.
   */
  routeMap?: Record<string, string>;
  className?: string;
};

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  title,
  items,
  routeMap,
  className,
}) => {
  const { user } = useAuth();

  const derivedItems = React.useMemo<BreadcrumbItem[]>(() => {
    if (items?.length) return items;

    const parts =
      title
        ?.split("/")
        .map((p) => p.trim())
        .filter(Boolean) ?? [];

    return parts.map((label) => ({ label }));
  }, [items, title]);

  // Use role-specific route map if user is VP Ops, otherwise use default
  const defaultMap =
    user?.role === UserRole.VP_OPS ? VP_OPS_ROUTE_MAP : DEFAULT_ROUTE_MAP;
  const map = routeMap ?? defaultMap;

  if (!derivedItems.length) return null;

  if (derivedItems.length === 1) {
    return (
      <span className={["text-[#070f1b]", className].filter(Boolean).join(" ")}>
        {derivedItems[0].label}
      </span>
    );
  }

  return (
    <span className={className}>
      {derivedItems.map((item, idx) => {
        const isLast = idx === derivedItems.length - 1;
        const href =
          item.href !== undefined
            ? item.href
            : !isLast
            ? map[item.label]
            : null;

        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {href ? (
              <Link
                to={href}
                className="text-[#888889] hover:text-[#070f1b] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "text-[#070f1b]" : "text-[#888889]"}>
                {item.label}
              </span>
            )}
            {!isLast && <span className="text-[#888889]">{` / `}</span>}
          </React.Fragment>
        );
      })}
    </span>
  );
};
