import { useCallback, useEffect, useRef, useState } from "react";
import { getDashboardStats } from "../services/dashboardService";
import { DashboardStats } from "../types/dashboard";

const areDashboardStatsEqual = (
  previous: DashboardStats | null,
  next: DashboardStats | null
) => {
  if (previous === next) {
    return true;
  }

  if (!previous || !next) {
    return false;
  }

  return (
    previous.totalClients === next.totalClients &&
    previous.activeClients === next.activeClients &&
    previous.overduePayments === next.overduePayments &&
    previous.totalOutlets === next.totalOutlets &&
    previous.paidThisMonth === next.paidThisMonth &&
    previous.dueThisMonth === next.dueThisMonth
  );
};

export const useDashboard = () => {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef(false);
  const requestInFlightRef = useRef(false);
  const hasLoadedRef = useRef(false);

  const fetchDashboard = useCallback(
    async (reason: "initial" | "manual" = "manual") => {
      if (requestInFlightRef.current) {
        console.log("[RE_RENDER_TRIGGER] useDashboard fetch skipped", {
          reason,
          cause: "request_already_in_flight",
        });
        return;
      }

      requestInFlightRef.current = true;

      if (isMountedRef.current) {
        console.log("[STATE_UPDATE] useDashboard loading -> true", { reason });
        setLoading(true);
        setError(null);
      }

      console.log("[API_CALL] useDashboard start", { reason });

      try {
        const response = await getDashboardStats();

        if (!response || typeof response !== "object") {
          throw new Error("Invalid dashboard API response");
        }

        if (!isMountedRef.current) {
          console.log("[STATE_UPDATE] useDashboard ignored", {
            reason,
            cause: "component_unmounted",
          });
          return;
        }

        setData((previous) => {
          if (areDashboardStatsEqual(previous, response)) {
            console.log("[STATE_UPDATE] useDashboard data unchanged", { reason });
            return previous;
          }

          console.log("[STATE_UPDATE] useDashboard data updated", {
            reason,
            totalClients: response.totalClients,
            activeClients: response.activeClients,
          });
          return response;
        });

        setError(null);
        hasLoadedRef.current = true;
        console.log("[API_CALL] useDashboard success", { reason });
      } catch (caughtError: any) {
        const message = caughtError?.message || "Something went wrong";

        if (!isMountedRef.current) {
          console.log("[STATE_UPDATE] useDashboard error ignored", {
            reason,
            cause: "component_unmounted",
          });
          return;
        }

        console.log("[API_CALL] useDashboard error", {
          reason,
          message,
        });
        setError((previous) => (previous === message ? previous : message));
      } finally {
        requestInFlightRef.current = false;

        if (isMountedRef.current) {
          console.log("[STATE_UPDATE] useDashboard loading -> false", { reason });
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    isMountedRef.current = true;
    console.log("[COMPONENT_RENDER] useDashboard mount");

    if (!hasLoadedRef.current) {
      void fetchDashboard("initial");
    }

    return () => {
      isMountedRef.current = false;
      console.log("[COMPONENT_RENDER] useDashboard unmount");
    };
  }, [fetchDashboard]);

  return {
    data,
    loading,
    error,
    refresh: fetchDashboard,
  };
};
