import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button";
import { useAuth } from "@/contexts/AuthContext";
import { getRoleDashboardPath } from "@/utils/routeHelpers";
import { Icon } from "@iconify/react";

/**
 * 403 Not Authorized Page
 * 
 * Displayed when a user tries to access a route they don't have permission for.
 */
const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoBack = () => {
    if (user) {
      // Redirect to user's role-based dashboard
      const dashboardPath = getRoleDashboardPath(user.role.name);
      navigate(dashboardPath);
    } else {
      // If no user, redirect to login
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <div className="max-w-md w-full text-center">
        {/* 403 Icon */}
        <div className="mb-6 flex justify-center">
          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-red-100 flex items-center justify-center">
            <Icon
              icon="solar:shield-warning-bold"
              className="text-red-500 text-6xl sm:text-7xl"
            />
          </div>
        </div>

        {/* Error Code */}
        <h1 className="text-6xl sm:text-7xl font-bold text-gray-900 mb-4">
          403
        </h1>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          Access Denied
        </h2>

        {/* Description */}
        <p className="text-base sm:text-lg text-gray-600 mb-2">
          You don't have permission to access this page.
        </p>
        <p className="text-sm sm:text-base text-gray-500 mb-8">
          If you believe this is an error, please contact your administrator.
        </p>

        {/* User Role Info (if logged in) */}
        {user && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Current Role:</span> {user.role.name}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              This page requires different permissions or role access.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant="primary"
            size="lg"
            onClick={handleGoBack}
            className="w-full sm:w-auto px-8"
            icon="solar:home-2-bold"
            iconPosition="left"
          >
            Go to Dashboard
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-8"
            icon="solar:arrow-left-bold"
            iconPosition="left"
          >
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;

