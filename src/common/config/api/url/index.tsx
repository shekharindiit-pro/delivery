const base = "/api/v1/";
const USER_LOGIN_URL = base + "auth/user-login";
const USER_FORGOT_PASSWORD = base + "auth/user-forgot-password";
const RESET_PASSWORD = base + "auth/reset-password";
const UPDATE_PROFILE_URL = base + "auth/update-profile";
const CHANGE_PASSWORD_URL = base + "auth/change-password";
const GET_PRESIGNED_URL = base + "auth/get-presigned-url";

const GET_ALL_DROPDOWNS = base + "admin/get-all-dropdowns";
const GET_ALL_USERS = base + "admin/get-all-users";
const GET_USER_BY_ID = base + "admin/get-user-by-id";
const ADD_USER = base + "admin/add-user";
const UPDATE_USER = base + "admin/update-user";
const DELETE_USER = base + "admin/delete-user";
const REFRESH_ORDERS = base + "admin/refresh-orders";
const REFRESH_ORDERS_DETAILS = base + "admin/refresh-orders-details";
const GET_ALL_ORDERS = base + "admin/get-all-orders";
const GET_ORDER_BY_ID = base + "admin/get-order-by-id";
const GET_ALL_DRIVERS = base + "admin/get-all-drivers";
const GET_DRIVER_BY_ID = base + "admin/get-driver-by-id";
const GET_DRIVER_ROUTES = base + "admin/get-driver-routes";
const GET_DASHBOARD_ROUTES = base + "admin/get-dashboard-routes";
const GET_SITES_PERFORMANCE = base + "admin/get-sites-performance";
const GET_SITE_DETAILS = base + "admin/get-site-details";
const GET_AREA_MANAGER_DASHBOARD = base + "area-manager/get-dashboard";
const GET_AREA_MANAGER_SITE_DETAILS = base + "area-manager/get-site-details";
const GET_AREA_MANAGER_DRIVER_ROUTES = base + "area-manager/get-driver-routes";
const GET_AREA_MANAGER_DRIVER_BY_ID = base + "area-manager/get-driver-by-id";
const GET_AREA_MANAGER_ORDER_BY_ID = base + "area-manager/get-order-by-id";
const GET_SITE_MANAGER_KPIS = base + "area-manager/get-site-manager-kpis";
const GET_MISSING_EVENTS = base + "area-manager/get-missing-events";
const GET_BRANDING_DRIVERS = base + "area-manager/get-branding-drivers";
const UPDATE_BRANDING = base + "area-manager/update-branding";
const GET_REPORTS_TREND = base + "admin/get-reports-trend";
const GET_ROUTE_PERFORMANCE = base + "admin/get-route-performance";
const GET_NOTIFICATIONS = base + "notification/get-notifications";
const MARK_NOTIFICATION_READ = base + "notification/mark-read";
const MARK_ALL_NOTIFICATIONS_READ = base + "notification/mark-all-read";

export {
  USER_LOGIN_URL,
  USER_FORGOT_PASSWORD,
  GET_ALL_DROPDOWNS,
  GET_ALL_USERS,
  GET_USER_BY_ID,
  ADD_USER,
  UPDATE_USER,
  RESET_PASSWORD,
  UPDATE_PROFILE_URL,
  DELETE_USER,
  CHANGE_PASSWORD_URL,
  GET_PRESIGNED_URL,
  REFRESH_ORDERS,
  REFRESH_ORDERS_DETAILS,
  GET_ALL_ORDERS,
  GET_ORDER_BY_ID,
  GET_ALL_DRIVERS,
  GET_DRIVER_BY_ID,
  GET_DRIVER_ROUTES,
  GET_DASHBOARD_ROUTES,
  GET_SITES_PERFORMANCE,
  GET_SITE_DETAILS,
  GET_AREA_MANAGER_DASHBOARD,
  GET_AREA_MANAGER_SITE_DETAILS,
  GET_AREA_MANAGER_DRIVER_ROUTES,
  GET_AREA_MANAGER_DRIVER_BY_ID,
  GET_AREA_MANAGER_ORDER_BY_ID,
  GET_SITE_MANAGER_KPIS,
  GET_MISSING_EVENTS,
  GET_BRANDING_DRIVERS,
  UPDATE_BRANDING,
  GET_REPORTS_TREND,
  GET_ROUTE_PERFORMANCE,
  GET_NOTIFICATIONS,
  MARK_NOTIFICATION_READ,
  MARK_ALL_NOTIFICATIONS_READ
};