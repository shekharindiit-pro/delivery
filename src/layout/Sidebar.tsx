import React, { useState, useMemo } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import Button from "@/components/Button";
import { IMAGES } from "@/contants/images";
import DashboardIcon from "@/components/svg-component/DashboardIcon";
import RoutesIcon from "@/components/svg-component/RoutesIcon";
import UserManagement from "@/components/svg-component/UserManagement";
import DriverIcon from "@/components/svg-component/DriverIcon";
import NewOrderIcon from "@/components/svg-component/NewOrderIcon";
import ReportIcon from "@/components/svg-component/ReportIcon";
import SettingsIcon from "@/components/svg-component/SettingsIcon";
import LogoutIcon from "@/components/svg-component/LogoutIcon";
import BrandingIcon from "@/components/svg-component/BrandingIcon";
import MissingEventsIcon from "@/components/svg-component/MissingEventsIcon";
import { useAuth } from "@/contexts/AuthContext";
import { getUserRoleFromName } from "@/types/roles";
import { Permission, UserRole } from "@/types/roles";
import { getRoleRoutePath } from "@/utils/routeHelpers";
import SitesIcon from "@/components/svg-component/SitesIcon";

interface Page {
  id: string;
  title: string;
  link: string;
  baseLink: string; // Base link without role prefix
  icon: React.ComponentType<{ fill?: string }>;
  requiredPermissions?: Permission[];
  allowedRoles?: UserRole[]; // If specified, only these roles can see this page (empty = all roles with permissions)
  isCommonRoute?: boolean; // If true, always use common route (no role prefix) - e.g., profile-settings
}

const allPages: Page[] = [
  {
    id: "Dashboard",
    title: "Dashboard",
    link: "/dashboard",
    baseLink: "dashboard",
    icon: DashboardIcon,
    requiredPermissions: [Permission.VIEW_DASHBOARD],
    // All roles with VIEW_DASHBOARD permission can see this
  },
  {
    id: "Routes",
    title: "Routes",
    link: "/routes",
    baseLink: "routes",
    icon: RoutesIcon,
    requiredPermissions: [Permission.VIEW_ROUTES],
    allowedRoles: [
      UserRole.AREA_MANAGER,
      UserRole.VP_OPS,
      UserRole.ADMIN,
      UserRole.SITE_MANAGER,
    ],
    // All roles with VIEW_ROUTES permission can see this
  },
  {
    id: "Sites",
    title: "Sites",
    link: "/sites",
    baseLink: "sites",
    icon: SitesIcon,
    requiredPermissions: [Permission.VIEW_SITES],
    allowedRoles: [UserRole.AREA_MANAGER],
    // All roles with VIEW_SITES permission can see this
  },
  {
    id: "Branding",
    title: "Branding",
    link: "/branding",
    baseLink: "branding",
    icon: BrandingIcon,
    requiredPermissions: [Permission.VIEW_BRANDING],
    allowedRoles: [UserRole.SITE_MANAGER],
    // All roles with VIEW_SITES permission can see this
  },
  {
    id: "MissingEvents",
    title: "Missing Events",
    link: "/missing-events",
    baseLink: "missing-events",
    icon: MissingEventsIcon,
    requiredPermissions: [Permission.VIEW_ORDERS],
    allowedRoles: [UserRole.SITE_MANAGER],
  },
  {
    id: "UserManagement",
    title: "User Management",
    link: "/users",
    baseLink: "users",
    icon: UserManagement,
    requiredPermissions: [Permission.VIEW_USERS],
    // Only Admin and VP Ops can see User Management
    allowedRoles: [UserRole.ADMIN],
  },
  {
    id: "Drivers",
    title: "Drivers",
    link: "/drivers",
    baseLink: "drivers",
    icon: DriverIcon,
    requiredPermissions: [Permission.VIEW_DRIVERS],
    // All roles with VIEW_DRIVERS permission can see this
    allowedRoles: [UserRole.ADMIN],
  },
  {
    id: "NewOrders",
    title: "New Orders",
    link: "/new-order",
    baseLink: "new-order",
    icon: NewOrderIcon,
    requiredPermissions: [Permission.VIEW_ORDERS],
    // All roles with VIEW_ORDERS permission can see this
    allowedRoles: [UserRole.ADMIN],
  },
  {
    id: "Reports",
    title: "Reports",
    link: "/reports",
    baseLink: "reports",
    icon: ReportIcon,
    requiredPermissions: [Permission.VIEW_REPORTS],
    // All roles with VIEW_REPORTS permission can see this
    allowedRoles: [UserRole.ADMIN],
  },
  {
    id: "Settings",
    title: "Settings",
    link: "/profile-settings",
    baseLink: "profile-settings",
    icon: SettingsIcon,
    requiredPermissions: [Permission.VIEW_SETTINGS],
    // Common route for all roles - no role prefix
    isCommonRoute: true,
  },
  {
    id: "Logout",
    title: "Logout",
    link: "/",
    baseLink: "/",
    icon: LogoutIcon,
    // Logout is available to all authenticated users
  },
];

interface SidebarProps {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, closeSidebar }) => {
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { canAccessRoute, logout, user } = useAuth();

  // Filter pages based on user role, permissions and generate role-based routes
  const pages = useMemo(() => {
    if (!user) {
      return [allPages.find((p) => p.id === "Logout")].filter(
        Boolean
      ) as Page[];
    }

    return allPages
      .filter((page) => {
        // Always show logout for authenticated users
        if (page.id === "Logout") return true;

        // If page has allowedRoles specified, check if user's role is in the list
        if (page.allowedRoles && page.allowedRoles.length > 0) {
          if (!page.allowedRoles.includes(getUserRoleFromName(user.role.name))) {
            return false;
          }
        }

        // Check if user has required permissions (use base link for permission check)
        if (page.requiredPermissions && page.requiredPermissions.length > 0) {
          return canAccessRoute(`/${page.baseLink}`);
        }

        // If no permissions required, show the page
        return true;
      })
      .map((page) => {
        // Skip role prefix for common routes (e.g., profile-settings) and logout
        if (
          page.isCommonRoute ||
          page.id === "Logout" ||
          page.baseLink === "/"
        ) {
          return page;
        }

        // Generate role-based route if user has a role-based path (Admin or VP Ops)
        const userRole = getUserRoleFromName(user.role.name);
        if (userRole === UserRole.ADMIN || userRole === UserRole.VP_OPS) {
          // Generate role-based route path
          return {
            ...page,
            link: getRoleRoutePath(userRole, page.baseLink),
          };
        }
        // For other roles (Area Manager, Site Manager, Site Delivery), use legacy routes
        return page;
      });
  }, [canAccessRoute, user]);

  const isActive = (link: string) => {
    if (link.includes("/dashboard")) {
      return location.pathname.includes("/dashboard");
    }
    return location.pathname.startsWith(link);
  };

  const handleLogoutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setLogoutModalOpen(true);
    if (window.innerWidth < 768) {
      closeSidebar();
    }
  };

  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false);
    logout();
    navigate("/login");
  };

  const handleLogoutCancel = () => {
    setLogoutModalOpen(false);
  };

  return (
    <>
      {/* Background overlay for mobile */}
      {sidebarOpen && (
        <button
          onClick={closeSidebar}
          className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[1030] transition-opacity duration-300 md:hidden border-none ${
            sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-[min(310px,85vw)] md:w-[240px] bg-gradient-to-b from-[#eaf6ff] to-[#d7f0ff] z-[1031] transition-all duration-300 ease-out overflow-y-auto overflow-x-hidden
          ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }
          scrollbar-thin scrollbar-thumb-black/10 scrollbar-track-transparent hover:scrollbar-thumb-black/20
        `}
        style={{
          scrollbarWidth: "thin",
        }}
      >
        {/* Close button inside sidebar for mobile */}
        <Button
          onClick={closeSidebar}
          variant="ghost"
          size="sm"
          icon="mdi:close"
          className="absolute top-5 right-5 z-20 md:hidden bg-white/70 hover:bg-white text-[#070f1b] rounded-lg p-2 hover:scale-110"
          aria-label="Close sidebar"
        />

        {/* Brand */}
        <div className="px-4 pt-14 sm:pt-7 pb-4">
          <Link
            to={
              user?.role === UserRole.ADMIN
                ? "/admin/dashboard"
                : user?.role === UserRole.VP_OPS
                ? "/vpops-admin/dashboard"
                : "/dashboard"
            }
          >
            <img src={IMAGES.Logo} alt="Logo" className="max-w-[210px]" />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="px-4 pt-6 pb-8">
          {pages.map((page) => {
            const isLogout = page.id === "Logout";
            // Never show logout as active
            const active = isLogout ? false : isActive(page.link);

            if (isLogout) {
              return (
                <div key={page.id} className="mb-3">
                  <button
                    onClick={handleLogoutClick}
                    className="flex items-center gap-3 h-12 px-4 py-3 rounded-2xl text-sm transition-all duration-200 relative group w-full text-left text-[#070f1b] hover:bg-white/60"
                  >
                    <page.icon fill="#070f1b" />
                    <span className="text-[15px] font-normal text-[#070f1b]">
                      {page.title}
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div key={page.id} className={`mb-3 `}>
                <NavLink
                  to={page.link}
                  end
                  onClick={() => {
                    if (window.innerWidth < 768) {
                      closeSidebar();
                    }
                  }}
                  className={`
                    flex items-center gap-3 h-12 px-4 py-3 rounded-2xl text-sm transition-all duration-200 relative group
                    ${
                      active
                        ? "text-white shadow-[0px_10px_28px_rgba(0,17,31,0.12)]"
                        : "text-[#070f1b] hover:bg-white/60"
                    }
                  `}
                  style={
                    active
                      ? {
                          backgroundImage:
                            "linear-gradient(110.323deg, #0882DF 5.82%, #00DAAE 109.66%)",
                        }
                      : undefined
                  }
                >
                  <page.icon fill={active ? "white" : "#070f1b"} />
                  <span
                    className={`text-[15px] font-normal ${
                      active ? "text-white" : "text-[#070f1b]"
                    }`}
                  >
                    {page.title}
                  </span>
                </NavLink>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-[1400] flex items-center justify-center p-4">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleLogoutCancel}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-[20px] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] w-full max-w-[530px] p-8">
            {/* Title */}
            <div className="mb-4">
              <h2 className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] mb-2 text-center">
                Are you sure you want to Logout?
              </h2>
              <p className="text-[14px] sm:text-[16px] text-[#888889] leading-relaxed text-center">
                You'll be signed out of your session. Make sure all your changes
                are saved before logging out.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8">
              <Button
                variant="outline"
                size="lg"
                onClick={handleLogoutCancel}
                className="w-full sm:w-[228px] text-sm h-[60px] rounded-[16px] border border-[#ea5455] !text-[#ea5455] bg-white hover:bg-[#fef2f2]"
              >
                No, keep me logged in
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={handleLogoutConfirm}
                className="w-full text-sm sm:w-[228px] h-[60px] rounded-[16px]"
              >
                Yes, log me out
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
