const base = "/api/v1/";
const USER_LOGIN_URL = base + "auth/user-login";
const USER_FORGOT_PASSWORD = base + "auth/user-forgot-password";
const RESET_PASSWORD = base + "auth/reset-password";
const UPDATE_PROFILE_URL = base + "auth/update-profile";
const CHANGE_PASSWORD_URL = base + "auth/change-password";
const GET_PRESIGNED_URL = base + "auth/get-presigned-url";

const GET_ALL_DROPDOWNS = base + "admin/get-all-dropdowns";
const GET_ALL_USERS = base + "admin/get-all-users";
const ADD_USER = base + "admin/add-user";

export {
  USER_LOGIN_URL,
  USER_FORGOT_PASSWORD,
  GET_ALL_DROPDOWNS,
  GET_ALL_USERS,
  ADD_USER,
  RESET_PASSWORD,
  UPDATE_PROFILE_URL,
  CHANGE_PASSWORD_URL,
  GET_PRESIGNED_URL
};