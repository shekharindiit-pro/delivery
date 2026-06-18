import { Routes, Route, Navigate, useParams } from "react-router-dom";
import Layout from "../Layout";
import Login from "../auth/Login";
import ForgotPassword from "../auth/ForgotPassword";
import ResetPassword from "../auth/ResetPassword";
import Dashboard from "../screens/admin/dashboard";
import ProfileSettings from "../screens/admin/profile-settings";
import Users from "../screens/admin/users";
import UserDetails from "../screens/admin/users/user-details";
import NewOrder from "../screens/admin/new-order";
import RoutesScreen from "../screens/admin/routes-page";
import RouteDetailsScreen from "../screens/admin/routes-page/route-details";
import OrderDetailsScreen from "../screens/admin/routes-page/order-details";
import Drivers from "@/screens/admin/drivers";
import DriverDetails from "@/screens/admin/drivers/driver-details";
import OrderDetails from "@/screens/admin/drivers/order-details";
import Reports from "@/screens/admin/reports";
import VpopsAdminDashboard from "@/screens/vpops-admin/dashboard";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RoleProtectedRoute } from "@/components/RoleProtectedRoute";
import { Permission, UserRole } from "@/types/roles";
import { useAuth } from "@/contexts/AuthContext";
import VpopsSiteDetails from "@/screens/vpops-admin/site-details";
import VpopsRouteDetails from "@/screens/vpops-admin/site-details/route-details";
import VpopsOrderDetails from "@/screens/vpops-admin/site-details/order-details";
import UnauthorizedPage from "@/screens/errors/403";
import AreaManagerDashboard from "@/screens/area-manager/dashboard";
import { getRoleDashboardPath } from "@/utils/routeHelpers";
import SiteManagerDashboard from "@/screens/site-manager/dashboard";
import SiteDeliveryDashboard from "@/screens/site-delivery/dashboard";
import AreaManagerSites from "@/screens/area-manager/sites";
import SiteManagerBranding from "@/screens/site-manager/branding";
import SiteManagerMissingEvents from "@/screens/site-manager/missing-events";

const VpopsSiteDetailsRedirect: React.FC = () => {
  const { siteName } = useParams<{ siteName: string }>();
  if (!siteName) return <Navigate to="/sites" replace />;
  return (
    <Navigate
      to={`/sites/${encodeURIComponent(siteName)}/site-details`}
      replace
    />
  );
};

// Component to redirect to role-specific dashboard
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={getRoleDashboardPath(user.role.name)} replace />;
};

// Component to handle root route - show login if not authenticated, redirect to dashboard if authenticated
const RootRoute = () => {
  const { user, isLoading } = useAuth();

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If user is authenticated, redirect to their dashboard
  if (user) {
    return <Navigate to={getRoleDashboardPath(user.role.name)} replace />;
  }

  // If not authenticated, show login
  return <Login />;
};

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Root route - handles authentication redirect */}
      <Route path="/" element={<RootRoute />} />

      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/403" element={<UnauthorizedPage />} />

      {/* Role-based redirect */}
      <Route
        path="/dashboard-redirect"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_DASHBOARD]}>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />

      {/* Admin routes - /admin/* - Only accessible by Admin role */}
      <Route
        path="/admin/dashboard"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_DASHBOARD]}
            allowedRoles={[UserRole.ADMIN]}
          >
            <Layout title={"Dashboard"}>
              <Dashboard />
            </Layout>
          </RoleProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_USERS]}
            allowedRoles={[UserRole.ADMIN]}
          >
            <Layout title={"Users"}>
              <Users />
            </Layout>
          </RoleProtectedRoute>
        }
      />
      <Route
        path="/admin/users/:userId/user-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_USERS]}>
            <Layout title={"User Management / User Details"}>
              <UserDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/drivers"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_DRIVERS]}>
            <Layout title={"Drivers"}>
              <Drivers />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/drivers/:driverId/driver-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_DRIVERS]}>
            <Layout title={"Drivers / Driver Details"}>
              <DriverDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/drivers/:orderId/order-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ORDERS]}>
            <Layout title={"Drivers / Driver Details / Order Details"}>
              <OrderDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/new-order"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ORDERS]}>
            <Layout title={"New Orders"}>
              <NewOrder />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_REPORTS]}>
            <Layout title={"Reports"}>
              <Reports />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/routes"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Routes"}>
              <RoutesScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/routes/details/:driverId"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Routes Management / Route Details"}>
              <RouteDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/routes/details/:driverId/orders/:orderId"
        element={
          <ProtectedRoute
            requiredPermissions={[
              Permission.VIEW_ROUTES,
              Permission.VIEW_ORDERS,
            ]}
          >
            <Layout title={"Routes Management / Route Details / Order Details"}>
              <OrderDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/orders/:orderId"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ORDERS]}>
            <Layout title={"Order Details"}>
              <OrderDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* VP Ops Admin routes - /vpops-admin/* - Only accessible by VP Ops role */}
      <Route
        path="/vpops-admin/dashboard"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_DASHBOARD]}
            allowedRoles={[UserRole.VP_OPS]}
          >
            <Layout title={"Dashboard"}>
              <VpopsAdminDashboard />
            </Layout>
          </RoleProtectedRoute>
        }
      />
      <Route
        path="/vpops-admin/sites/:siteName/site-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_SITES]}>
            <VpopsSiteDetailsRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vpops-admin/sites/:siteName/route-details/:routeId"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Dashboard / Site Details / Route Details"}>
              <VpopsRouteDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vpops-admin/sites/:siteName/order-details/:orderId"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ORDERS]}>
            <Layout title={"Dashboard / Site Details / Order Details"}>
              <VpopsOrderDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vpops-admin/routes"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Routes"}>
              <RoutesScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vpops-admin/routes/details/:driverId"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Routes Management / Route Details"}>
              <RouteDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vpops-admin/routes/details/:driverId/orders/:orderId"
        element={
          <ProtectedRoute
            requiredPermissions={[
              Permission.VIEW_ROUTES,
              Permission.VIEW_ORDERS,
            ]}
          >
            <Layout title={"Routes Management / Route Details / Order Details"}>
              <OrderDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Area Manager routes - /area-manager/* - Only accessible by Area Manager role */}

      <Route
        path="/area-manager/dashboard"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_DASHBOARD]}
            allowedRoles={[UserRole.AREA_MANAGER]}
          >
            <Layout title={"Dashboard"}>
              <AreaManagerDashboard />
            </Layout>
          </RoleProtectedRoute>
        }
      />

      {/* Common Sites route (used by Area Manager sidebar) */}
      <Route
        path="/sites"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_SITES]}
            allowedRoles={[UserRole.AREA_MANAGER]}
          >
            <Layout title={"Sites"}>
              <AreaManagerSites />
            </Layout>
          </RoleProtectedRoute>
        }
      />

      {/* Common Site Details route (shared across roles) */}
      <Route
        path="/sites/:siteName/site-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_SITES]}>
            <Layout title={"Sites / Site Details"}>
              <VpopsSiteDetails />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Site Manager routes - /site-manager/* - Only accessible by Site Manager role */}
      <Route
        path="/site-manager/dashboard"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_DASHBOARD]}
            allowedRoles={[UserRole.SITE_MANAGER]}
          >
            <Layout title={"Dashboard"}>
              <SiteManagerDashboard />
            </Layout>
          </RoleProtectedRoute>
        }
      />

      {/* Branding (Site Manager) - common path to match sidebar */}
      <Route
        path="/branding"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_BRANDING]}
            allowedRoles={[UserRole.SITE_MANAGER]}
          >
            <Layout title={"Branding"}>
              <SiteManagerBranding />
            </Layout>
          </RoleProtectedRoute>
        }
      />
      <Route
        path="/missing-events"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_ORDERS]}
            allowedRoles={[UserRole.SITE_MANAGER]}
          >
            <Layout title={"Missing Events"}>
              <SiteManagerMissingEvents />
            </Layout>
          </RoleProtectedRoute>
        }
      />
      {/* Site Delivery routes - /site-delivery/* - Only accessible by Site Delivery role */}
      <Route
        path="/site-delivery/dashboard"
        element={
          <RoleProtectedRoute
            requiredPermissions={[Permission.VIEW_DASHBOARD]}
            allowedRoles={[UserRole.SITE_DELIVERY]}
          >
            <Layout title={"Dashboard"}>
              <SiteDeliveryDashboard />
            </Layout>
          </RoleProtectedRoute>
        }
      />

      {/* Legacy routes for backward compatibility - redirect to role-based routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_DASHBOARD]}>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_USERS]}>
            <Layout title={"Users"}>
              <Users />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:userId/user-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_USERS]}>
            <Layout title={"User Management / User Details"}>
              <UserDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/drivers"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_DRIVERS]}>
            <Layout title={"Drivers"}>
              <Drivers />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/drivers/:driverId/driver-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_DRIVERS]}>
            <Layout title={"Drivers / Driver Details"}>
              <DriverDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/drivers/:orderId/order-details"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ORDERS]}>
            <Layout title={"Drivers / Driver Details / Order Details"}>
              <OrderDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/new-order"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ORDERS]}>
            <Layout title={"New Orders"}>
              <NewOrder />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile-settings"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_SETTINGS]}>
            <Layout title={"Settings"}>
              <ProfileSettings />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_REPORTS]}>
            <Layout title={"Reports"}>
              <Reports />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/routes"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Routes"}>
              <RoutesScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/routes/details/:driverId"
        element={
          <ProtectedRoute requiredPermissions={[Permission.VIEW_ROUTES]}>
            <Layout title={"Routes Management / Route Details"}>
              <RouteDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/routes/details/:driverId/orders/:orderId"
        element={
          <ProtectedRoute
            requiredPermissions={[
              Permission.VIEW_ROUTES,
              Permission.VIEW_ORDERS,
            ]}
          >
            <Layout title={"Routes Management / Route Details / Order Details"}>
              <OrderDetailsScreen />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Catch-all route for unmatched URLs - redirect to 403 or login */}
      <Route
        path="*"
        element={
          <ProtectedRoute requiredPermissions={[]}>
            <UnauthorizedPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AdminRoutes;
