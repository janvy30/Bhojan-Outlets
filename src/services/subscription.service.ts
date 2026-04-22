import BASE_URL from "../config/api";

/* ======================================================
   GET ALL SUBSCRIPTION PLANS WITH ACTIONS
   PURPOSE:
   - Fetch all plans + module actions mapping
   - Used in Subscriptions Screen
   - Requires valid JWT token
====================================================== */
export const getAllPlans = async (token: string) => {
  try {
    // BLOCK EARLY IF TOKEN MISSING
    if (!token) {
      console.log("No token provided. Skipping API call.");
      return [];
    }

    console.log("CALLING API: /permission/all-plans-actions");

    const res = await fetch(`${BASE_URL}/permissions/all-plans-actions`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("STATUS:", res.status);

    // HANDLE NON-200 RESPONSES
    if (!res.ok) {
      const text = await res.text();
      console.log(" RAW ERROR RESPONSE:", text);
      throw new Error(`HTTP ERROR ${res.status}`);
    }

    const json = await res.json();

    console.log("FULL RESPONSE:", json);

    // BACKEND FAILURE HANDLING
    if (!json.success) {
      throw new Error(json.message || "API returned failure");
    }

    // SAFE RETURN
    return json.data || [];

  } catch (err: any) {
    console.log("SUBSCRIPTION SERVICE ERROR:", err.message);
    throw err;
  }
};