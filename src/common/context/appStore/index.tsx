import React, { createContext, useState, useEffect } from "react";
import { GetDataFromLocalStorage, SaveDataInLocalStorage } from "@common/methods/local_storage";
import { local_storage } from "@common/config/general";
import { useAuth } from "@/contexts/AuthContext";

interface AppStoreContextType {
  get_user_token: () => string | null;
  set_user_token: (token: string) => void;
  user_details: any;
  setUserDetails: (details: any) => void;
  isContextReady: boolean;
}

const AppStoreContext = createContext<AppStoreContextType | undefined>(undefined);
const { Provider } = AppStoreContext;

interface AppStoreProviderProps {
  children: React.ReactNode;
}

const AppStoreProvider: React.FC<AppStoreProviderProps> = ({ children }) => {
  const [userDetails, setUserDetailsState] = useState<any>(null);
  const [isContextReady, setIsContextReady] = useState(false);
  const { token, getToken } = useAuth();

  useEffect(() => {
    const initializeData = async () => {
      try {
        const storedUserDetails = await GetDataFromLocalStorage(local_storage.user_details_key);
        if (storedUserDetails) {
          setUserDetailsState(storedUserDetails);
        }
      } catch (error) {
        console.error("Error loading user details:", error);
      } finally {
        setIsContextReady(true);
      }
    };

    initializeData();
  }, []);

  const get_user_token = (): string | null => {
    return getToken();
  };

  const set_user_token = async (token: string): Promise<void> => {
    await SaveDataInLocalStorage({ data: token, storage_key_name: local_storage.token_key });
  };

  const setUserDetails = async (details: any): Promise<void> => {
    setUserDetailsState(details);
    if (details) {
      await SaveDataInLocalStorage({ data: details, storage_key_name: local_storage.user_details_key });
    }
  };

  return (
    <Provider value={{
      get_user_token,
      set_user_token,
      user_details: userDetails,
      setUserDetails,
      isContextReady
    }}>
      {children}
    </Provider>
  );
};

export { AppStoreContext, AppStoreProvider };