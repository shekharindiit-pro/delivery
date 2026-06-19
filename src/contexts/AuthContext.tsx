/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User, Permission, hasPermission, canAccessRoute } from "@/types/roles";
import { SaveDataInLocalStorage, GetDataFromLocalStorage, RemoveDataFromLocalStorage } from "@common/methods/local_storage";
import { local_storage } from "@common/config/general";
import { closeSocket } from "@common/socket";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (userData: User, authToken?: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  canAccessRoute: (route: string) => boolean;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_USER_STORAGE_KEY = local_storage.user_details_key;
const AUTH_TOKEN_STORAGE_KEY = local_storage.token_key;

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user and token from localStorage on mount
  useEffect(() => {
    const loadAuthData = async () => {
      if (import.meta.env.DEV) {
        console.log('🔄 AuthContext: Loading auth data from localStorage...');
      }

      try {
        const [storedUser, storedToken] = await Promise.all([
          GetDataFromLocalStorage(AUTH_USER_STORAGE_KEY),
          GetDataFromLocalStorage(AUTH_TOKEN_STORAGE_KEY),
        ]);

        if (import.meta.env.DEV) {
          console.log('🔍 AuthContext: Found in localStorage:', {
            hasUser: !!storedUser,
            hasToken: !!storedToken,
            user: storedUser ? storedUser.name : 'none',
            role: storedUser ? storedUser.role?.name : 'none'
          });
        }

        if (storedUser && storedToken) {
          setUser(storedUser);
          setToken(storedToken);
          if (import.meta.env.DEV) {
            console.log('✅ AuthContext: User authenticated from localStorage');
          }
        } else {
          if (import.meta.env.DEV) {
            console.log('⚠️ AuthContext: No valid auth data found in localStorage');
          }
        }
      } catch (error) {
        console.error("Error loading auth data from storage:", error);
        await Promise.all([
          RemoveDataFromLocalStorage(AUTH_USER_STORAGE_KEY),
          RemoveDataFromLocalStorage(AUTH_TOKEN_STORAGE_KEY),
        ]);
      } finally {
        setIsLoading(false);
        if (import.meta.env.DEV) {
          console.log('✅ AuthContext: Initialization complete');
        }
      }
    };

    loadAuthData();
  }, []);

  const login = async (userData: User, authToken?: string) => {
    if (import.meta.env.DEV) {
      console.log('🔐 AuthContext: Login called with:', {
        user: userData.name,
        role: userData.role.name,
        hasToken: !!authToken
      });
    }

    setUser(userData);

    if (authToken) {
      setToken(authToken);
      await Promise.all([
        SaveDataInLocalStorage({ data: userData, storage_key_name: AUTH_USER_STORAGE_KEY }),
        SaveDataInLocalStorage({ data: authToken, storage_key_name: AUTH_TOKEN_STORAGE_KEY }),
      ]);
    } else {
      await SaveDataInLocalStorage({ data: userData, storage_key_name: AUTH_USER_STORAGE_KEY });
    }

    if (import.meta.env.DEV) {
      console.log('✅ AuthContext: Login successful, data saved to localStorage');
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    closeSocket(); // drop the socket so a later login reconnects with the new token
    await Promise.all([
      RemoveDataFromLocalStorage(AUTH_USER_STORAGE_KEY),
      RemoveDataFromLocalStorage(AUTH_TOKEN_STORAGE_KEY),
    ]);
  };

  const updateUser = async (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      await SaveDataInLocalStorage({ data: updatedUser, storage_key_name: AUTH_USER_STORAGE_KEY });
    }
  };

  const getToken = (): string | null => {
    return token;
  };

  const checkPermission = (permission: Permission): boolean => {
    return hasPermission(user, permission);
  };

  const checkAnyPermission = (permissions: Permission[]): boolean => {
    if (!user || permissions.length === 0) return false;
    return permissions.some((permission) => checkPermission(permission));
  };

  const checkAllPermissions = (permissions: Permission[]): boolean => {
    if (!user || permissions.length === 0) return false;
    return permissions.every((permission) => checkPermission(permission));
  };

  const checkRouteAccess = (route: string): boolean => {
    return canAccessRoute(user, route);
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    updateUser,
    hasPermission: checkPermission,
    hasAnyPermission: checkAnyPermission,
    hasAllPermissions: checkAllPermissions,
    canAccessRoute: checkRouteAccess,
    getToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
