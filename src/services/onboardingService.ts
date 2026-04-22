import api from "./api";

/* ================================
   CREATE CLIENT ONBOARDING
================================ */
export const createClientOnboarding = async (payload: any) => {
  try {
    console.log(" Sending payload to backend:", payload);

    const response = await api.post("/clients/onboard", payload);

    console.log(" Response:", response.data);

    return response.data;
  } catch (error: any) {
    console.error(" Onboarding API Error:", error?.response?.data || error.message);

    return {
      success: false,
      message:
        error?.response?.data?.message ||
        "Something went wrong while onboarding client",
    };
  }
};

/* ================================
   CHECK DUPLICATE RESTAURANT
================================ */
export const checkDuplicateRestaurant = async (name: string, pin: string) => {
  try {
    const response = await api.get(
      `/clients/check-duplicate?name=${name}&pin_code=${pin}`
    );

    return response.data;
  } catch (error: any) {
    console.error("Duplicate check error:", error?.response?.data || error.message);
    return { success: false, isDuplicate: false, data: [] };
  }
};

/* ================================
   FETCH PLANS (UPDATED - FIXED)
================================ */
export const getPlans = async () => {
  try {
    console.log("📦 Fetching subscription plans...");

    const response = await api.get("/permissions/all-plans-actions");

    if (!response.data?.success) {
      console.warn("⚠️ No plans returned from backend");
      return [];
    }

    const plans = response.data.data || [];

    console.log("✅ Plans fetched:", plans);

    //   NORMALIZE FOR DROPDOWN
    return plans.map((p: any) => ({
      id: p.plan_id,
      name: p.plan_name,
    }));

  } catch (error: any) {
    console.error(
      "❌ Failed to fetch plans:",
      error?.response?.data || error.message
    );

    return [];
  }
};