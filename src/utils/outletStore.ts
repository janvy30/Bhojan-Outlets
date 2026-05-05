// ─── In-memory cache ──────────────────────────────────────────────────────────

let _cache: any = null;

// ─────────────────────────────────────────────────────────────────────────────
// SET — called by OutletContext every time the admin picks a different outlet
// ─────────────────────────────────────────────────────────────────────────────
export const setSelectedOutletGlobal = (outlet: any): void => {
  console.log(
    "[outletStore] SET →",
    outlet?.client_id ?? "null",
    outlet?.restaurant_brand_name ?? ""
  );
  _cache = outlet ?? null;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET — called by api.ts interceptor on every request (must be synchronous)
// Returns the full outlet object, or null if nothing is selected yet.
// ─────────────────────────────────────────────────────────────────────────────
export const getSelectedOutlet = (): any => {
  return _cache;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ID — lightweight shorthand used by the header injector
// ─────────────────────────────────────────────────────────────────────────────
export const getSelectedOutletId = (): string | null => {
  return _cache?.client_id ?? null;
};

// ─────────────────────────────────────────────────────────────────────────────
// CLEAR — call on logout so next session starts clean
// ─────────────────────────────────────────────────────────────────────────────
export const clearSelectedOutlet = (): void => {
  console.log("[outletStore] CLEAR");
  _cache = null;
};