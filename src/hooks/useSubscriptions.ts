import { useCallback, useEffect, useRef, useState } from "react";
import { getAllPlans } from "../services/subscription.service";

const arePlansEqual = (previous: any[], next: any[]) => {
  if (previous === next || previous.length !== next.length) {
    return previous === next;
  }

  return previous.every(
    (plan, index) => JSON.stringify(plan) === JSON.stringify(next[index])
  );
};

export const useSubscriptions = (token: string) => {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(Boolean(token));

  const isMountedRef = useRef(false);
  const requestInFlightRef = useRef(false);

  const fetchPlans = useCallback(async () => {
    if (!token) {
      console.log("[RE_RENDER_TRIGGER] useSubscriptions fetch skipped", {
        cause: "missing_token",
      });

      if (isMountedRef.current) {
        setLoading(false);
      }

      return;
    }

    if (requestInFlightRef.current) {
      console.log("[RE_RENDER_TRIGGER] useSubscriptions fetch skipped", {
        cause: "request_already_in_flight",
      });
      return;
    }

    requestInFlightRef.current = true;

    if (isMountedRef.current) {
      console.log("[STATE_UPDATE] useSubscriptions loading -> true");
      setLoading(true);
    }

    console.log("[API_CALL] useSubscriptions start");

    try {
      const data = await getAllPlans(token);

      if (!isMountedRef.current) {
        console.log("[STATE_UPDATE] useSubscriptions ignored", {
          cause: "component_unmounted",
        });
        return;
      }

      setPlans((previous) => {
        if (arePlansEqual(previous, data)) {
          console.log("[STATE_UPDATE] useSubscriptions data unchanged");
          return previous;
        }

        console.log("[STATE_UPDATE] useSubscriptions data updated", {
          count: data.length,
        });
        return data;
      });
    } catch (error: any) {
      console.log("[API_CALL] useSubscriptions error", {
        message: error?.message || "Unknown error",
      });
    } finally {
      requestInFlightRef.current = false;

      if (isMountedRef.current) {
        console.log("[STATE_UPDATE] useSubscriptions loading -> false");
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    isMountedRef.current = true;
    console.log("[COMPONENT_RENDER] useSubscriptions mount");
    void fetchPlans();

    return () => {
      isMountedRef.current = false;
      console.log("[COMPONENT_RENDER] useSubscriptions unmount");
    };
  }, [fetchPlans]);

  return { plans, loading, refresh: fetchPlans };
};
