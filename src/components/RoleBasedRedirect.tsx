import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getRoleDashboardPath } from "@/utils/routeHelpers";

/**
 * RoleBasedRedirect component that redirects users to their appropriate dashboard based on role
 */
export const RoleBasedRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role (single source of truth)
  return <Navigate to={getRoleDashboardPath(user.role.name)} replace />;
};
