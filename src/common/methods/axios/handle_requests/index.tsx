import { useContext } from "react";
import { AxiosStoreContext } from "@common/context/axiosStore";
import { USER_LOGIN_URL, USER_FORGOT_PASSWORD, RESET_PASSWORD, UPDATE_PROFILE_URL, CHANGE_PASSWORD_URL, GET_PRESIGNED_URL, GET_ALL_DROPDOWNS, GET_ALL_USERS, ADD_USER } from "@common/config/api/url";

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

  const handle_get_all_users_req = async (data) => {
    const res = await userAxios.post(GET_ALL_USERS, data);
    return res.data;
  };

  const handle_add_user_req = async (data) => {
    const res = await userAxios.post(ADD_USER, data);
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
    handle_add_user_req,
  };
};

export default HandleApiRequest;
