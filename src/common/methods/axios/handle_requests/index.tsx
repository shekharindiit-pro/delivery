import { useContext } from "react";
import { AxiosStoreContext } from "@common/context/axiosStore";
import {
  USER_LOGIN_URL,
  USER_FORGOT_PASSWORD,
  RESET_PASSWORD,
  UPDATE_PROFILE_URL,
  CHANGE_PASSWORD_URL,
  GET_PRESIGNED_URL,
  GET_ALL_DROPDOWNS,
  GET_ALL_USERS,
  GET_USER_BY_ID,
  ADD_USER,
  UPDATE_USER,
  DELETE_USER,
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
} from "@common/config/api/url";

const HandleApiRequest = () => {
  const { userAxios } = useContext(AxiosStoreContext);

  const handle_user_login_req = async (data) => {
    const res = await userAxios.post(USER_LOGIN_URL, data);
    return res.data;
  };

  const handle_user_forgot_password_req = async (data) => {
    const res = await userAxios.post(USER_FORGOT_PASSWORD, data);
    return res.data;
  };

  const handle_reset_pass_req = async (data) => {
    const res = await userAxios.post(RESET_PASSWORD, data);
    return res.data;
  };

  const handle_get_update_profile_req = async (data) => {
    const res = await userAxios.post(UPDATE_PROFILE_URL, data);
    return res.data;
  };
  const handle_delete_user_req = async (data) => {
    const res = await userAxios.post(DELETE_USER, data);
    return res.data;
  };

  const handle_change_password_req = async (data) => {
    const res = await userAxios.post(CHANGE_PASSWORD_URL, data);
    return res.data;
  };

  const handle_get_presigned_url_req = async (data) => {
    const res = await userAxios.post(GET_PRESIGNED_URL, data);
    return res.data;
  };

  const handle_get_all_dropdowns_req = async (data) => {
    const res = await userAxios.post(GET_ALL_DROPDOWNS, data);
    return res.data;
  };
  const handle_refresh_orders_req = async (data) => {
    const res = await userAxios.post(REFRESH_ORDERS, data);
    return res.data;
  };

  const handle_refresh_orders_details_req = async (data) => {
    const res = await userAxios.post(REFRESH_ORDERS_DETAILS, data);
    return res.data;
  };

  const handle_get_all_orders_req = async (data) => {
    const res = await userAxios.post(GET_ALL_ORDERS, data);
    return res.data;
  };

  const handle_get_order_by_id_req = async (data) => {
    const res = await userAxios.post(GET_ORDER_BY_ID, data);
    return res.data;
  };

  const handle_get_all_users_req = async (data) => {
    const res = await userAxios.post(GET_ALL_USERS, data);
    return res.data;
  };

  const handle_get_user_by_id_req = async (data) => {
    const res = await userAxios.post(GET_USER_BY_ID, data);
    return res.data;
  };

  const handle_add_user_req = async (data) => {
    const res = await userAxios.post(ADD_USER, data);
    return res.data;
  };

  const handle_update_user_req = async (data) => {
    const res = await userAxios.post(UPDATE_USER, data);
    return res.data;
  };

  const handle_get_all_drivers_req = async (data) => {
    const res = await userAxios.post(GET_ALL_DRIVERS, data);
    return res.data;
  };

  const handle_get_driver_by_id_req = async (data) => {
    const res = await userAxios.post(GET_DRIVER_BY_ID, data);
    return res.data;
  };

  const handle_get_driver_routes_req = async (data) => {
    const res = await userAxios.post(GET_DRIVER_ROUTES, data);
    return res.data;
  };

  const handle_get_dashboard_routes_req = async (data) => {
    const res = await userAxios.post(GET_DASHBOARD_ROUTES, data);
    return res.data;
  };

  const handle_get_sites_performance_req = async (data) => {
    const res = await userAxios.post(GET_SITES_PERFORMANCE, data);
    return res.data;
  };

  const handle_get_site_details_req = async (data) => {
    const res = await userAxios.post(GET_SITE_DETAILS, data);
    return res.data;
  };

  const handle_get_area_manager_dashboard_req = async (data) => {
    const res = await userAxios.post(GET_AREA_MANAGER_DASHBOARD, data);
    return res.data;
  };

  const handle_get_area_manager_site_details_req = async (data) => {
    const res = await userAxios.post(GET_AREA_MANAGER_SITE_DETAILS, data);
    return res.data;
  };

  const handle_get_area_manager_driver_routes_req = async (data) => {
    const res = await userAxios.post(GET_AREA_MANAGER_DRIVER_ROUTES, data);
    return res.data;
  };

  const handle_get_area_manager_driver_by_id_req = async (data) => {
    const res = await userAxios.post(GET_AREA_MANAGER_DRIVER_BY_ID, data);
    return res.data;
  };

  const handle_get_area_manager_order_by_id_req = async (data) => {
    const res = await userAxios.post(GET_AREA_MANAGER_ORDER_BY_ID, data);
    return res.data;
  };

  const handle_get_site_manager_kpis_req = async (data) => {
    const res = await userAxios.post(GET_SITE_MANAGER_KPIS, data);
    return res.data;
  };

  const handle_get_missing_events_req = async (data) => {
    const res = await userAxios.post(GET_MISSING_EVENTS, data);
    return res.data;
  };

  const handle_get_branding_drivers_req = async (data) => {
    const res = await userAxios.post(GET_BRANDING_DRIVERS, data);
    return res.data;
  };

  const handle_update_branding_req = async (data) => {
    const res = await userAxios.post(UPDATE_BRANDING, data);
    return res.data;
  };

  const handle_get_reports_trend_req = async (data) => {
    const res = await userAxios.post(GET_REPORTS_TREND, data);
    return res.data;
  };

  const handle_get_route_performance_req = async (data) => {
    const res = await userAxios.post(GET_ROUTE_PERFORMANCE, data);
    return res.data;
  };

  const handle_get_notifications_req = async (data) => {
    const res = await userAxios.post(GET_NOTIFICATIONS, data);
    return res.data;
  };

  const handle_mark_notification_read_req = async (data) => {
    const res = await userAxios.post(MARK_NOTIFICATION_READ, data);
    return res.data;
  };

  const handle_mark_all_notifications_read_req = async (data) => {
    const res = await userAxios.post(MARK_ALL_NOTIFICATIONS_READ, data);
    return res.data;
  };

  return {
    handle_user_login_req,
    handle_user_forgot_password_req,
    handle_reset_pass_req,
    handle_get_update_profile_req,
    handle_change_password_req,
    handle_get_presigned_url_req,
    handle_get_all_dropdowns_req,
    handle_get_all_users_req,
    handle_get_user_by_id_req,
    handle_add_user_req,
    handle_update_user_req,
    handle_delete_user_req,
    handle_refresh_orders_req,
    handle_refresh_orders_details_req,
    handle_get_all_orders_req,
    handle_get_order_by_id_req,
    handle_get_all_drivers_req,
    handle_get_driver_by_id_req,
    handle_get_driver_routes_req,
    handle_get_dashboard_routes_req,
    handle_get_sites_performance_req,
    handle_get_site_details_req,
    handle_get_area_manager_dashboard_req,
    handle_get_area_manager_site_details_req,
    handle_get_area_manager_driver_routes_req,
    handle_get_area_manager_driver_by_id_req,
    handle_get_area_manager_order_by_id_req,
    handle_get_site_manager_kpis_req,
    handle_get_missing_events_req,
    handle_get_branding_drivers_req,
    handle_update_branding_req,
    handle_get_reports_trend_req,
    handle_get_route_performance_req,
    handle_get_notifications_req,
    handle_mark_notification_read_req,
    handle_mark_all_notifications_read_req
  };
};

export default HandleApiRequest;

