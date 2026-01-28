import { useAuth } from "@/contexts/AuthContext";
import { Permission } from "@/types/roles";

/**
 * Hook to check if the current user has a specific permission
 * 
 * @example
 * const canEditUsers = usePermission(Permission.EDIT_USERS);
 * if (canEditUsers) {
 *   // Show edit button
 * }
 */
export const usePermission = (permission: Permission): boolean => {
  const { hasPermission } = useAuth();
  return hasPermission(permission);
};

/**
 * Hook to check if the current user has any of the specified permissions
 * 
 * @example
 * const canManageUsers = useAnyPermission([Permission.EDIT_USERS, Permission.DELETE_USERS]);
 */
export const useAnyPermission = (permissions: Permission[]): boolean => {
  const { hasAnyPermission } = useAuth();
  return hasAnyPermission(permissions);
};

/**
 * Hook to check if the current user has all of the specified permissions
 * 
 * @example
 * const canFullyManageUsers = useAllPermissions([Permission.EDIT_USERS, Permission.DELETE_USERS]);
 */
export const useAllPermissions = (permissions: Permission[]): boolean => {
  const { hasAllPermissions } = useAuth();
  return hasAllPermissions(permissions);
};

/**
 * Hook to check if the current user can access a specific route
 * 
 * @example
 * const canAccessUsersPage = useRouteAccess("/users");
 */
export const useRouteAccess = (route: string): boolean => {
  const { canAccessRoute } = useAuth();
  return canAccessRoute(route);
};

