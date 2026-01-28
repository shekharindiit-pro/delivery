import { UserRole, getUserRoleFromName } from "@/types/roles";

/**
 * Get the base route path for a specific role (accepts both UserRole enum and string)
 */
export const getRoleBasePath = (role: UserRole | string): string => {
  const userRole = typeof role === 'string' ? getUserRoleFromName(role) : role;

  switch (userRole) {
    case UserRole.ADMIN:
      return "/admin";
    case UserRole.VP_OPS:
      return "/vpops-admin";
    case UserRole.AREA_MANAGER:
      return "/area-manager";
    case UserRole.SITE_MANAGER:
      return "/site-manager";
    case UserRole.SITE_DELIVERY:
      return "/site-delivery";
    default:
      return "";
  }
};

/**
 * Get the dashboard path for a specific role (accepts both UserRole enum and string)
 */
export const getRoleDashboardPath = (role: UserRole | string): string => {
  const userRole = typeof role === 'string' ? getUserRoleFromName(role) : role;

  switch (userRole) {
    case UserRole.ADMIN:
      return "/admin/dashboard";
    case UserRole.VP_OPS:
      return "/vpops-admin/dashboard";
    case UserRole.AREA_MANAGER:
      return "/area-manager/dashboard";
    case UserRole.SITE_MANAGER:
      return "/site-manager/dashboard";
    case UserRole.SITE_DELIVERY:
      return "/site-delivery/dashboard";
    default:
      return "/dashboard";
  }
};

/**
 * Get the route path for a specific role and route (accepts both UserRole enum and string)
 */
export const getRoleRoutePath = (role: UserRole | string, route: string): string => {
  const basePath = getRoleBasePath(role);

  // Remove leading slash from route if present
  const cleanRoute = route.startsWith("/") ? route.slice(1) : route;

  // If no base path, return original route
  if (!basePath) {
    return `/${cleanRoute}`;
  }

  return `${basePath}/${cleanRoute}`;
};

