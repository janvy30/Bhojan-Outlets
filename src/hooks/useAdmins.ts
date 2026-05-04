import { useState, useCallback, useEffect, useRef } from "react";
import { Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import {
  createSuperAdminAPI,
  getSuperAdminsAPI,
  updateSuperAdminAPI,
  deleteSuperAdminAPI,
  Admin,
  CreateAdminPayload,
  UpdateAdminPayload,
  toggleAdminStatusAPI,
} from "../services/admin.service";

const areAdminsEqual = (previous: Admin[], next: Admin[]) => {
  if (previous === next || previous.length !== next.length) {
    return previous === next;
  }

  return previous.every(
    (admin, index) => JSON.stringify(admin) === JSON.stringify(next[index])
  );
};

export const useAdmins = () => {
  const { userToken } = useAuth();

  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isMountedRef = useRef(false);
  const requestInFlightRef = useRef(false);

  const fetchAdmins = useCallback(async () => {
    if (!userToken) {
      console.log("[RE_RENDER_TRIGGER] useAdmins fetch skipped", {
        cause: "missing_token",
      });
      return;
    }

    if (requestInFlightRef.current) {
      console.log("[RE_RENDER_TRIGGER] useAdmins fetch skipped", {
        cause: "request_already_in_flight",
      });
      return;
    }

    requestInFlightRef.current = true;

    if (isMountedRef.current) {
      console.log("[STATE_UPDATE] useAdmins loading -> true");
      setLoading(true);
    }

    console.log("[API_CALL] useAdmins start");

    try {
      const data = await getSuperAdminsAPI(userToken);

      if (!isMountedRef.current) {
        console.log("[STATE_UPDATE] useAdmins ignored", {
          cause: "component_unmounted",
        });
        return;
      }

      setAdmins((previous) => {
        if (areAdminsEqual(previous, data)) {
          console.log("[STATE_UPDATE] useAdmins data unchanged");
          return previous;
        }

        console.log("[STATE_UPDATE] useAdmins data updated", { count: data.length });
        return data;
      });
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to load admins");
    } finally {
      requestInFlightRef.current = false;

      if (isMountedRef.current) {
        console.log("[STATE_UPDATE] useAdmins loading -> false");
        setLoading(false);
      }
    }
  }, [userToken]);

  useEffect(() => {
    isMountedRef.current = true;
    console.log("[COMPONENT_RENDER] useAdmins mount");

    if (userToken) {
      void fetchAdmins();
    }

    return () => {
      isMountedRef.current = false;
      console.log("[COMPONENT_RENDER] useAdmins unmount");
    };
  }, [fetchAdmins, userToken]);

  // Re-throws so manage-admins.tsx can show a toast instead of a native Alert
  const createAdmin = async (
    payload: CreateAdminPayload,
    onSuccess?: () => void
  ) => {
    if (!userToken) return;

    setSubmitting(true);
    try {
      await createSuperAdminAPI(payload, userToken);
      await fetchAdmins();
      onSuccess?.();
    } catch (error: any) {
      throw error; // propagate to manage-admins.tsx for toast display
    } finally {
      setSubmitting(false);
    }
  };

  // Re-throws so manage-admins.tsx can show a toast instead of a native Alert
  const updateAdmin = async (
    id: string,
    payload: UpdateAdminPayload,
    onSuccess?: () => void
  ) => {
    if (!userToken) return;

    setSubmitting(true);
    try {
      await updateSuperAdminAPI(id, payload, userToken);
      await fetchAdmins();
      onSuccess?.();
    } catch (error: any) {
      throw error; // propagate to manage-admins.tsx for toast display
    } finally {
      setSubmitting(false);
    }
  };

  // Keeps Alert.alert — no uniqueness concern on delete
  const deleteAdmin = async (id: string, onSuccess?: () => void) => {
    if (!userToken) return;

    setSubmitting(true);
    try {
      await deleteSuperAdminAPI(id, userToken);
      await fetchAdmins();
      onSuccess?.();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to deactivate admin");
    } finally {
      setSubmitting(false);
    }
  };

  // Keeps Alert.alert — no uniqueness concern on toggle
  const toggleAdminStatus = async (id: string) => {
    if (!userToken) return;

    setSubmitting(true);
    try {
      await toggleAdminStatusAPI(id, userToken);
      await fetchAdmins();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to toggle admin status");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    admins,
    loading,
    submitting,
    fetchAdmins,
    createAdmin,
    updateAdmin,
    deleteAdmin,
    toggleAdminStatus,
  };
};