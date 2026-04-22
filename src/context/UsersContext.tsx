import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

import { getUsersAPI } from "../services/user.service";
import { useAuth } from "./AuthContext";

export type User = {
  user_id: string;
  name: string;
  role_name: string;
  phone: string;
  email: string;
  is_active: boolean;
};

type UsersContextType = {
  users: User[];
  loading: boolean;
  refreshUsers: () => Promise<void>;
};

const UsersContext = createContext<UsersContextType | undefined>(undefined);

export function UsersProvider({ children }: { children: ReactNode }) {
  const { userToken } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const isFetchingRef = useRef(false);

  const refreshUsers = useCallback(async () => {
    if (!userToken || isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    setLoading(true);

    try {
      const data = await getUsersAPI();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.log("Users fetch error:", error?.message || error);
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
    }
  }, [userToken]);

  const value = useMemo(
    () => ({
      users,
      loading,
      refreshUsers,
    }),
    [loading, refreshUsers, users]
  );

  return <UsersContext.Provider value={value}>{children}</UsersContext.Provider>;
}

export function useUsers() {
  const context = useContext(UsersContext);

  if (!context) {
    throw new Error("useUsers must be used inside UsersProvider");
  }

  return context;
}
