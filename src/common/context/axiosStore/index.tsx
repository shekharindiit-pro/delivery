import React, { createContext, useContext } from "react";
import { SERVER_URL } from "@common/config/api/server";
import axios from "axios";
import { AppStoreContext } from "../appStore";
import { local_storage } from "@common/config/general";

interface AxiosStoreContextType {
  userAxios: typeof axios;
}

const AxiosStoreContext = createContext<AxiosStoreContextType | undefined>(undefined);
const { Provider } = AxiosStoreContext;

interface AxiosStoreProviderProps {
  children: React.ReactNode;
}

const AxiosStoreProvider: React.FC<AxiosStoreProviderProps> = ({ children }) => {
  const app_store_context = useContext(AppStoreContext);
  const { get_user_token } = app_store_context!;

  const userAxios = axios.create({
    baseURL: SERVER_URL,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    withCredentials: true,
  });

  userAxios.interceptors.request.use(
    (config) => {
      const token = get_user_token();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
        if (import.meta.env.DEV) {
          console.log(`🔒 AxiosStore: Adding token to ${config.method?.toUpperCase()} ${config.url}`);
        }
      } else if (import.meta.env.DEV && !token) {
        console.warn(`⚠️ AxiosStore: No token available for ${config.method?.toUpperCase()} ${config.url}`);
      }

      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
      }
      return config;
    },
    (error) => {
      console.log("Request interceptor error:", error);
      return Promise.reject(error);
    }
  );

  // Add response interceptor for token expiration handling
  userAxios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expired or invalid, redirect to login
        localStorage.removeItem(local_storage.user_details_key);
        localStorage.removeItem(local_storage.token_key);
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );

  return <Provider value={{ userAxios }}>{children}</Provider>;
};

export { AxiosStoreContext, AxiosStoreProvider };