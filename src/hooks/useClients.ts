import { useCallback, useEffect, useRef, useState } from "react";
import { getClients } from "../services/dashboardService";

type ClientRecord = {
  client_id: string | null;
  id: string | null;
  restaurant_name: string;
  client_name: string;
  city: string;
  phone: string;
  email: string;
  outlets: number | string;
  payment_status: string;
  status: string;
  onboarding_date: string;
  last_paid: string;
  next_renewal: string;
  go_live: string;
  subscription_plan: string;
};

const formatDate = (value: unknown) => {
  if (!value || value === "N/A") {
    return "-";
  }

  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? "-" : date.toISOString().split("T")[0];
};

const mapClient = (client: any): ClientRecord => ({
  client_id: client.client_id || client._id || client.id || null,
  id: client.client_id || client._id || client.id || null,
  restaurant_name: client.restaurant_name || "-",
  client_name: client.client_name || "-",
  city: client.city || "-",
  phone: client.phone || "-",
  email: client.email || "-",
  outlets: client.outlets ?? "-",
  payment_status: client.payment_status || "-",
  // FIX: subscription status is now stored as "ACTIVE"/"INACTIVE" not "PAID"
  // Also preserve onboarding_status if present, otherwise use subscription status directly
  status: client.onboarding_status
    ? client.onboarding_status
    : (client.status === "ACTIVE" || client.status === "PAID")
      ? "ACTIVE"
      : client.status || "INACTIVE",
  onboarding_date: formatDate(client.onboarding_date || client.created_at),
  last_paid: formatDate(client.last_paid_date || client.last_payment_date),
  next_renewal: formatDate(client.next_renewal || client.next_renewal_date),
  go_live: formatDate(client.go_live),
  subscription_plan: client.subscription_plan || "-",
});

const areClientListsEqual = (previous: ClientRecord[], next: ClientRecord[]) => {
  if (previous === next || previous.length !== next.length) {
    return previous === next;
  }

  return previous.every((previousClient, index) => {
    const nextClient = next[index];
    return JSON.stringify(previousClient) === JSON.stringify(nextClient);
  });
};

export const useClients = () => {
  const [data, setData] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef(false);
  const requestInFlightRef = useRef(false);
  const hasLoadedRef = useRef(false);

  const fetchClients = useCallback(
    async (reason: "initial" | "manual" = "manual") => {
      if (requestInFlightRef.current) {
        console.log("[RE_RENDER_TRIGGER] useClients fetch skipped", {
          reason,
          cause: "request_already_in_flight",
        });
        return;
      }

      requestInFlightRef.current = true;

      if (isMountedRef.current) {
        console.log("[STATE_UPDATE] useClients loading -> true", { reason });
        setLoading(true);
        setError(null);
      }

      console.log("[API_CALL] useClients start", { reason });

      try {
        const response = await getClients();
        const rawClients = Array.isArray(response?.clients) ? response.clients : [];
        const mappedClients = rawClients.map(mapClient);

        if (!isMountedRef.current) {
          console.log("[STATE_UPDATE] useClients ignored", {
            reason,
            cause: "component_unmounted",
          });
          return;
        }

        setData((previous) => {
          if (areClientListsEqual(previous, mappedClients)) {
            console.log("[STATE_UPDATE] useClients data unchanged", {
              reason,
              count: mappedClients.length,
            });
            return previous;
          }

          console.log("[STATE_UPDATE] useClients data updated", {
            reason,
            count: mappedClients.length,
          });
          return mappedClients;
        });

        setError(null);
        hasLoadedRef.current = true;
        console.log("[API_CALL] useClients success", {
          reason,
          count: mappedClients.length,
        });
      } catch (caughtError: any) {
        const message = caughtError?.message || "Failed to load clients";

        if (!isMountedRef.current) {
          console.log("[STATE_UPDATE] useClients error ignored", {
            reason,
            cause: "component_unmounted",
          });
          return;
        }

        console.log("[API_CALL] useClients error", {
          reason,
          message,
        });
        setData((previous) => (previous.length === 0 ? previous : []));
        setError((previous) => (previous === message ? previous : message));
      } finally {
        requestInFlightRef.current = false;

        if (isMountedRef.current) {
          console.log("[STATE_UPDATE] useClients loading -> false", { reason });
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    isMountedRef.current = true;
    console.log("[COMPONENT_RENDER] useClients mount");

    if (!hasLoadedRef.current) {
      void fetchClients("initial");
    }

    return () => {
      isMountedRef.current = false;
      console.log("[COMPONENT_RENDER] useClients unmount");
    };
  }, [fetchClients]);

  return { data, loading, error, refresh: fetchClients };
};