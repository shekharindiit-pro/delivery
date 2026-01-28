import React, { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Permission } from "@/types/roles";

interface PermissionGateProps {
  children: ReactNode;
  requiredPermissions: Permission[];
  requireAll?: boolean; // If true, requires ALL permissions; if false, requires ANY permission
  fallback?: ReactNode; // What to render if permission is denied
  showError?: boolean; // If true, shows an error message instead of hiding content
}

/**
 * PermissionGate component for UI-level access control
 * 
 * Use this component to conditionally render UI elements based on user permissions.
 * 
 * @example
 * <PermissionGate requiredPermissions={[Permission.EDIT_USERS]}>
 *   <EditButton />
 * </PermissionGate>
 * 
 * @example
 * <PermissionGate 
 *   requiredPermissions={[Permission.EDIT_USERS, Permission.DELETE_USERS]}
 *   requireAll={true}
 *   fallback={<p>You need both edit and delete permissions</p>}
 * >
 *   <AdminPanel />
 * </PermissionGate>
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  requiredPermissions,
  requireAll = false,
  fallback = null,
  showError = false,
}) => {
  const { hasAnyPermission, hasAllPermissions } = useAuth();

  if (requiredPermissions.length === 0) {
    return <>{children}</>;
  }

  const hasAccess = requireAll
    ? hasAllPermissions(requiredPermissions)
    : hasAnyPermission(requiredPermissions);

  if (!hasAccess) {
    if (showError) {
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">
            You don't have permission to access this content.
          </p>
        </div>
      );
    }
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

