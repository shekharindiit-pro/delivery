import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Permission, UserRole, getUserRoleFromName } from "@/types/roles";

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: Permission[];
  allowedRoles?: UserRole[]; // If specified, only these roles can access
}

/**
 * RoleProtectedRoute component that guards routes based on role and permissions
 * 
 * @param children - The component to render if access is granted
 * @param requiredPermissions - Array of permissions required to access the route
 * @param allowedRoles - Array of roles allowed to access this route (optional)
 */
export const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  allowedRoles,
}) => {
  const { isAuthenticated, isLoading, user, hasAnyPermission } = useAuth();
  const location = useLocation();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user's role is allowed
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(getUserRoleFromName(user.role.name))) {
    // Redirect to 403 page if role is not allowed
    return <Navigate to="/403" state={{ from: location, reason: "role" }} replace />;
  }

  // If no permissions required, allow access (if role check passed)
  if (requiredPermissions.length === 0) {
    return <>{children}</>;
  }

  // Check permissions
  const hasAccess = hasAnyPermission(requiredPermissions);

  if (!hasAccess) {
    // Redirect to 403 page if access denied
    return <Navigate to="/403" state={{ from: location, reason: "permission" }} replace />;
  }

  return <>{children}</>;
};

