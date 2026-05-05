/**
 * OutletContext.tsx  —  FULLY FIXED
 *
 * FIXES IN THIS VERSION:
 * ──────────────────────────────────────────────────────
 * 1. DEFAULT OUTLET — The API now returns `is_default: true` on the parent/
 *    main branch row. On first login (nothing in AsyncStorage) we find the
 *    row where is_default === true and select it. Falls back to outlets[0]
 *    if no is_default row is found (backward compat).
 *
 * 2. REFRESH PERSISTENCE — On refresh, AsyncStorage is read first and the
 *    stored outlet is primed into both in-memory store AND React state
 *    BEFORE the fetch fires. This prevents any flash of "no outlet selected".
 *    After the fetch, we validate the stored outlet still exists; if not,
 *    fall back to the default.
 *
 * 3. OUTLET NAME NOT VANISHING — The stored outlet object now includes the
 *    full outlet data (restaurant_brand_name etc.) so when restored from
 *    AsyncStorage the dropdown label is correct immediately, before the
 *    fetch completes.
 *
 * 4. LOGOUT RESET — clearOutletState() wipes AsyncStorage, React state,
 *    and the in-memory store. initDone.current is reset to false so the
 *    next login runs the full init sequence again.
 *
 * 5. RACE CONDITION — isHydrated is only set to true AFTER both AsyncStorage
 *    read AND fetch are complete. ClientShell blocks its UI until then,
 *    preventing any screen from rendering with a null outlet.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setSelectedOutletGlobal, clearSelectedOutlet } from "../utils/outletStore";
import api from "../services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Outlet = {
  client_id: string;
  restaurant_brand_name?: string;
  client_name?: string;
  is_parent?: boolean;
  is_default?: boolean;
  [key: string]: any;
};

type OutletContextType = {
  selectedOutlet: Outlet | null;
  setSelectedOutlet: (outlet: Outlet | null) => void;
  outlets: Outlet[];
  outletsLoading: boolean;
  refreshOutlets: () => Promise<void>;
  /**
   * true once AsyncStorage has been read AND outlets have been fetched.
   * ClientShell blocks its UI until this is true.
   */
  isHydrated: boolean;
  /** Call on logout to wipe all outlet state */
  clearOutletState: () => void;
};

export const OUTLET_STORAGE_KEY = "@selectedOutlet";

const OutletContext = createContext<OutletContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function OutletProvider({ children }: { children: React.ReactNode }) {
  const [selectedOutlet, setSelectedOutletState] = useState<Outlet | null>(null);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [outletsLoading, setOutletsLoading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Guard against running the init sequence more than once per session
  const initDone = useRef(false);

  // ── Fetch outlets from API ────────────────────────────────────────────────
  const fetchOutlets = useCallback(async (): Promise<Outlet[]> => {
    try {
      setOutletsLoading(true);
      const res = await api.get("/clients/children", {
        headers: { "X-Skip-Outlet-Header": "true" },
      });
      const list: Outlet[] = res.data?.data || [];
      setOutlets(list);
      console.log("[OutletContext] fetched", list.length, "outlets");
      return list;
    } catch (err) {
      console.error("[OutletContext] Failed to fetch outlets:", err);
      setOutlets([]);
      return [];
    } finally {
      setOutletsLoading(false);
    }
  }, []);

  // ── Determine the default outlet from a list ──────────────────────────────
  // Priority: is_default === true → is_parent === true → index 0
  const findDefaultOutlet = useCallback((list: Outlet[]): Outlet | null => {
    if (list.length === 0) return null;
    const byDefault = list.find((o) => o.is_default === true);
    if (byDefault) return byDefault;
    const byParent = list.find((o) => o.is_parent === true);
    if (byParent) return byParent;
    return list[0];
  }, []);

  // ── Public refresh — call after adding/deleting an outlet ─────────────────
  const refreshOutlets = useCallback(async () => {
    const list = await fetchOutlets();

    // After refresh, validate current selection still exists
    setSelectedOutletState((current) => {
      if (!current) return current;
      const stillExists = list.some((o) => o.client_id === current.client_id);
      if (!stillExists) {
        const fallback = findDefaultOutlet(list);
        if (fallback) {
          setSelectedOutletGlobal(fallback);
          AsyncStorage.setItem(OUTLET_STORAGE_KEY, JSON.stringify(fallback)).catch(() => {});
          return fallback;
        }
        return null;
      }
      // Update the stored outlet with fresh data from the API (e.g. name changes)
      const refreshed = list.find((o) => o.client_id === current.client_id) || current;
      setSelectedOutletGlobal(refreshed);
      AsyncStorage.setItem(OUTLET_STORAGE_KEY, JSON.stringify(refreshed)).catch(() => {});
      return refreshed;
    });
  }, [fetchOutlets, findDefaultOutlet]);

  // ── Persist selection + update in-memory store ────────────────────────────
  const setSelectedOutlet = useCallback((outlet: Outlet | null) => {
    console.log("[OutletContext] setSelectedOutlet →", outlet?.client_id ?? "null",
      outlet?.restaurant_brand_name ?? "");

    // 1. Sync in-memory store immediately (api.ts interceptor reads this)
    if (outlet) {
      setSelectedOutletGlobal(outlet);
    } else {
      clearSelectedOutlet();
    }

    // 2. Update React state
    setSelectedOutletState(outlet);

    // 3. Persist full outlet object to AsyncStorage (fire-and-forget)
    //    Store the complete object so the name is available after refresh
    if (outlet) {
      AsyncStorage.setItem(OUTLET_STORAGE_KEY, JSON.stringify(outlet)).catch((err) =>
        console.warn("[OutletContext] Failed to persist outlet:", err)
      );
    } else {
      AsyncStorage.removeItem(OUTLET_STORAGE_KEY).catch(() => {});
    }
  }, []);

  // ── Clear everything on logout ────────────────────────────────────────────
  const clearOutletState = useCallback(() => {
    clearSelectedOutlet();
    setSelectedOutletState(null);
    setOutlets([]);
    setIsHydrated(false);
    initDone.current = false;   // ← reset so next login runs init again
    AsyncStorage.removeItem(OUTLET_STORAGE_KEY).catch(() => {});
    console.log("[OutletContext] cleared — logout");
  }, []);

  // ── Init sequence (runs once per session) ────────────────────────────────
  // Order:
  //   a) Read AsyncStorage → prime state + in-memory store immediately.
  //      This prevents any flash of empty dropdown on refresh.
  //   b) Fetch outlets list from API.
  //   c) Validate stored outlet still exists; update it with fresh server data.
  //   d) If nothing stored → auto-select the default (is_default or is_parent).
  //   e) Mark isHydrated = true → unblock ClientShell.
  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;

    (async () => {
      let storedOutlet: Outlet | null = null;

      // ── a) Read AsyncStorage ──────────────────────────────────────────────
      try {
        const raw = await AsyncStorage.getItem(OUTLET_STORAGE_KEY);
        if (raw) {
          storedOutlet = JSON.parse(raw) as Outlet;
          console.log(
            "[OutletContext] restored from storage:",
            storedOutlet.client_id,
            storedOutlet.restaurant_brand_name
          );
          // Prime BOTH the in-memory store AND React state immediately.
          // This means the dropdown shows the right outlet name RIGHT NOW,
          // before the fetch below completes.
          setSelectedOutletGlobal(storedOutlet);
          setSelectedOutletState(storedOutlet);
        } else {
          console.log("[OutletContext] no stored outlet");
        }
      } catch (err) {
        console.warn("[OutletContext] AsyncStorage read failed:", err);
      }

      // ── b) Fetch outlets list ─────────────────────────────────────────────
      const list = await fetchOutlets();

      // ── c) & d) Validate / auto-select ───────────────────────────────────
      if (list.length > 0) {
        if (!storedOutlet) {
          // Nothing stored → pick the default outlet (main branch)
          const defaultOutlet = findDefaultOutlet(list);
          if (defaultOutlet) {
            console.log(
              "[OutletContext] no stored outlet — auto-selecting default:",
              defaultOutlet.client_id,
              defaultOutlet.restaurant_brand_name
            );
            setSelectedOutlet(defaultOutlet);
          }
        } else {
          // Check the stored outlet still exists in the list
          const freshVersion = list.find((o) => o.client_id === storedOutlet!.client_id);

          if (!freshVersion) {
            // Stored outlet was deleted → fall back to default
            console.warn(
              "[OutletContext] stored outlet no longer exists — falling back to default"
            );
            const defaultOutlet = findDefaultOutlet(list);
            if (defaultOutlet) {
              setSelectedOutlet(defaultOutlet);
            }
          } else {
            // Update in-memory with fresh server data (e.g. name may have changed)
            // but keep the user's selection
            console.log(
              "[OutletContext] stored outlet validated — refreshing data:",
              freshVersion.client_id
            );
            setSelectedOutletGlobal(freshVersion);
            setSelectedOutletState(freshVersion);
            // Re-persist the refreshed version
            AsyncStorage.setItem(OUTLET_STORAGE_KEY, JSON.stringify(freshVersion)).catch(() => {});
          }
        }
      }

      // ── e) Unblock UI ─────────────────────────────────────────────────────
      setIsHydrated(true);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <OutletContext.Provider
      value={{
        selectedOutlet,
        setSelectedOutlet,
        outlets,
        outletsLoading,
        refreshOutlets,
        isHydrated,
        clearOutletState,
      }}
    >
      {children}
    </OutletContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useOutlet() {
  const context = useContext(OutletContext);
  if (!context) {
    throw new Error("useOutlet must be used inside <OutletProvider>");
  }
  return context;
}