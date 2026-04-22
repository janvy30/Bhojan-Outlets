import axios from "axios"
import BASE_URL from "../config/api"

// 🔹 Create reusable axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
})

/* ============================================================
   🔥 SAVE REWARD CONFIG
============================================================ */

export const saveRewardConfig = async (data: any) => {
  try {
    console.log("🚀 SAVE API:", `${BASE_URL}/reward-rules/save`)

    const response = await api.post("/reward-rules/save", data)

    return response.data

  } catch (error: any) {
    console.error("❌ SAVE ERROR STATUS:", error?.response?.status)
    console.error("❌ SAVE ERROR DATA:", error?.response?.data)

    throw new Error(
      error?.response?.data?.message || "Failed to save reward config"
    )
  }
}

/* ============================================================
   🔥 GET REWARD CONFIG
============================================================ */

export const getRewardConfig = async (clientId: string) => {
  try {
    console.log("🚀 GET API:", `${BASE_URL}/reward-rules/${clientId}`)

    const response = await api.get(`/reward-rules/${clientId}`)

    return response.data

  } catch (error: any) {
    console.error("❌ GET ERROR STATUS:", error?.response?.status)
    console.error("❌ GET ERROR DATA:", error?.response?.data)

    throw new Error(
      error?.response?.data?.message || "Failed to fetch reward config"
    )
  }
}