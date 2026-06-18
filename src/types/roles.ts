/**
 * Role-Based Access Control (RBAC) Types and Definitions
 * 
 * This file defines all roles, permissions, and access control types
 * for the DMS-Web application.
 */

// User Roles
export enum UserRole {
  ADMIN = "Admin",
  VP_OPS = "VP of Operations",
  AREA_MANAGER = "Area Manager",
  SITE_MANAGER = "Site Manager",
  SITE_DELIVERY = "Site Delivery",
}

// Permission Types
export enum Permission {
  // Dashboard
  VIEW_DASHBOARD = "view:dashboard",

  // User Management
  VIEW_USERS = "view:users",
  CREATE_USERS = "create:users",
  EDIT_USERS = "edit:users",
  DELETE_USERS = "delete:users",

  // Drivers
  VIEW_DRIVERS = "view:drivers",
  CREATE_DRIVERS = "create:drivers",
  EDIT_DRIVERS = "edit:drivers",
  DELETE_DRIVERS = "delete:drivers",

  // Orders
  VIEW_ORDERS = "view:orders",
  CREATE_ORDERS = "create:orders",
  EDIT_ORDERS = "edit:orders",
  DELETE_ORDERS = "delete:orders",

  // Routes
  VIEW_ROUTES = "view:routes",
  CREATE_ROUTES = "create:routes",
  EDIT_ROUTES = "edit:routes",
  DELETE_ROUTES = "delete:routes",

  // Sites
  VIEW_SITES = "view:sites",

  // Branding
  VIEW_BRANDING = "view:branding",

  // Reports
  VIEW_REPORTS = "view:reports",
  EXPORT_REPORTS = "export:reports",

  // Settings
  VIEW_SETTINGS = "view:settings",
  EDIT_SETTINGS = "edit:settings",

  // Delivery-specific
  VIEW_DELIVERIES = "view:deliveries",
  UPDATE_DELIVERY_STATUS = "update:delivery:status",

  // Regional/Site Access
  ACCESS_ALL_REGIONS = "access:all:regions",
  ACCESS_ASSIGNED_REGIONS = "access:assigned:regions",
  ACCESS_ASSIGNED_SITES = "access:assigned:sites",
}

// Route Permissions Mapping
export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  "/dashboard": [Permission.VIEW_DASHBOARD],
  "/users": [Permission.VIEW_USERS],
  "/drivers": [Permission.VIEW_DRIVERS],
  "/new-order": [Permission.VIEW_ORDERS, Permission.CREATE_ORDERS],
  "/routes": [Permission.VIEW_ROUTES],
  "/sites": [Permission.VIEW_SITES],
  "/branding": [Permission.VIEW_BRANDING],
  "/missing-events": [Permission.VIEW_ORDERS],
  "/reports": [Permission.VIEW_REPORTS],
  "/profile-settings": [Permission.VIEW_SETTINGS],
};

// Role to Permissions Mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    // Full access to everything
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_USERS,
    Permission.CREATE_USERS,
    Permission.EDIT_USERS,
    Permission.DELETE_USERS,
    Permission.VIEW_DRIVERS,
    Permission.CREATE_DRIVERS,
    Permission.EDIT_DRIVERS,
    Permission.DELETE_DRIVERS,
    Permission.VIEW_ORDERS,
    Permission.CREATE_ORDERS,
    Permission.EDIT_ORDERS,
    Permission.DELETE_ORDERS,
    Permission.VIEW_ROUTES,
    Permission.CREATE_ROUTES,
    Permission.EDIT_ROUTES,
    Permission.DELETE_ROUTES,
    Permission.VIEW_SITES,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_REPORTS,
    Permission.VIEW_SETTINGS,
    Permission.EDIT_SETTINGS,
    Permission.ACCESS_ALL_REGIONS,
  ],

  [UserRole.VP_OPS]: [
    // Limited admin access - can view and manage but not delete critical data
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_USERS,
    Permission.EDIT_USERS,
    Permission.VIEW_DRIVERS,
    Permission.EDIT_DRIVERS,
    Permission.VIEW_ORDERS,
    Permission.CREATE_ORDERS,
    Permission.EDIT_ORDERS,
    Permission.VIEW_ROUTES,
    Permission.CREATE_ROUTES,
    Permission.EDIT_ROUTES,
    Permission.VIEW_SITES,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_REPORTS,
    Permission.VIEW_SETTINGS,
    Permission.ACCESS_ALL_REGIONS,
  ],

  [UserRole.AREA_MANAGER]: [
    // Access to assigned regions only
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_DRIVERS,
    Permission.EDIT_DRIVERS,
    Permission.VIEW_ORDERS,
    Permission.CREATE_ORDERS,
    Permission.EDIT_ORDERS,
    Permission.VIEW_ROUTES,
    Permission.EDIT_ROUTES,
    Permission.VIEW_SITES,
    Permission.VIEW_REPORTS,
    Permission.VIEW_SETTINGS,
    Permission.ACCESS_ASSIGNED_REGIONS,
  ],

  [UserRole.SITE_MANAGER]: [
    // Access to assigned sites only
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_DRIVERS,
    Permission.VIEW_ORDERS,
    Permission.CREATE_ORDERS,
    Permission.EDIT_ORDERS,
    Permission.VIEW_ROUTES,
    Permission.VIEW_SITES,
    Permission.VIEW_BRANDING,
    Permission.VIEW_REPORTS,
    Permission.VIEW_SETTINGS,
    Permission.ACCESS_ASSIGNED_SITES,
  ],

  [UserRole.SITE_DELIVERY]: [
    // Delivery-related screens only
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_DELIVERIES,
    Permission.UPDATE_DELIVERY_STATUS,
    Permission.VIEW_ROUTES,
    Permission.VIEW_SITES,
    Permission.VIEW_SETTINGS,
    Permission.ACCESS_ASSIGNED_SITES,
  ],
};

// Role object structure from API
export interface Role {
  _id: string;
  name: string;
  status: string;
  display: string;
  created_at: string;
  updated_at: string;
  __v: number;
}

// User interface with role and assigned regions/sites
export interface User {
  _id: string;
  email: string;
  name: string;
  phone?: string;
  profile_image?: string;
  profile_picture?: string;
  role: Role;
  assignedRegions?: string[]; // For Area Manager
  assignedSites?: string[]; // For Site Manager and Site Delivery
  permissions?: Permission[]; // Optional: custom permissions override
  notifications_enabled?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  __v?: number;
}

// Helper function to get permissions for a role
export function getPermissionsForRole(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

// Helper function to get UserRole enum from role name
export function getUserRoleFromName(roleName: string): UserRole {
  switch (roleName) {
    case "Admin":
      return UserRole.ADMIN;
    case "VP of Operations":
      return UserRole.VP_OPS;
    case "Area Manager":
      return UserRole.AREA_MANAGER;
    case "Site Manager":
      return UserRole.SITE_MANAGER;
    case "Site Delivery":
      return UserRole.SITE_DELIVERY;
    default:
      return UserRole.ADMIN; // Default fallback
  }
}

// Helper function to check if user has permission
export function hasPermission(
  user: User | null,
  permission: Permission
): boolean {
  if (!user) return false;

  // Check custom permissions first (if provided)
  if (user.permissions && user.permissions.includes(permission)) {
    return true;
  }

  // Check role-based permissions
  const userRole = getUserRoleFromName(user.role.name);
  const rolePermissions = getPermissionsForRole(userRole);
  return rolePermissions.includes(permission);
}

// Helper function to check if user has any of the required permissions
export function hasAnyPermission(
  user: User | null,
  permissions: Permission[]
): boolean {
  if (!user || permissions.length === 0) return false;
  return permissions.some((permission) => hasPermission(user, permission));
}

// Helper function to check if user has all required permissions
export function hasAllPermissions(
  user: User | null,
  permissions: Permission[]
): boolean {
  if (!user || permissions.length === 0) return false;
  return permissions.every((permission) => hasPermission(user, permission));
}

// Helper function to check route access
export function canAccessRoute(user: User | null, route: string): boolean {
  if (!user) return false;

  const requiredPermissions = ROUTE_PERMISSIONS[route];
  if (!requiredPermissions || requiredPermissions.length === 0) {
    // If route has no permissions defined, allow access (for public routes)
    return true;
  }

  return hasAnyPermission(user, requiredPermissions);
}

