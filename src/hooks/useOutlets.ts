/**
 * useOutlets.ts
 *
 * ─── OUTLET LIST HOOK — NOW READS FROM CONTEXT ───────────────────────────────
 *
 * KEY CHANGE: This hook no longer fetches from the API directly.
 * OutletContext now owns the outlets list (fetched once on login).
 * This hook is a thin wrapper that reads from context so existing
 * components that call useOutlets() continue to work without changes.
 *
 * Benefits:
 *   • No duplicate API calls — outlets fetched exactly once per session.
 *   • No per-screen loading flashes.
 *   • refresh() delegates to OutletContext.refreshOutlets() which
 *     re-fetches and updates the global list (use after add/delete outlet).
 */

import { useOutlet } from "../context/OutletContext";

export const useOutlets = () => {
  const { outlets, outletsLoading, refreshOutlets } = useOutlet();

  return {
    outlets,
    loading: outletsLoading,
    refresh: refreshOutlets,
  };
};