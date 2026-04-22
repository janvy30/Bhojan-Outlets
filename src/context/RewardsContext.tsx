import React, { createContext, useContext, useState } from "react"
import {
  saveRewardConfig,
  getRewardConfig
} from "../services/rewards.service"
import { useAuth } from "./AuthContext"

const RewardsContext = createContext<any>(null)

export function RewardsProvider({ children }: any) {

  const { user } = useAuth()   // ✅ SINGLE SOURCE OF TRUTH

  const [config, setConfig] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  /* ============================================================
     🔥 GET CLIENT ID FROM AUTH
  ============================================================ */
  const getClientId = () => {
    const id = user?.client_id

    console.log("🔥 CLIENT_ID FROM AUTH:", id)

    if (!id) {
      throw new Error("Client ID missing from AuthContext")
    }

    return id
  }

  /* ============================================================
     🔥 LOAD CONFIG FROM DB
  ============================================================ */
  const loadConfig = async () => {
    try {
      setLoading(true)

      const client_id = getClientId()

      const data = await getRewardConfig(client_id)

      console.log("📥 LOAD RESPONSE:", data)

      if (data) {
        setConfig({
          amount: data.amount_per_point || 0,
          points: data.points_per_unit || 0,
          minBilling: data.minimum_bill_amount || 0,
          active: data.is_active ?? false
        })
      } else {
        setConfig(null)
      }

    } catch (err) {
      console.error("❌ Load config error:", err)
    } finally {
      setLoading(false)
    }
  }

  /* ============================================================
     🔥 SAVE CONFIG TO DB
  ============================================================ */
  const saveConfig = async (payload: any) => {
    try {
      setLoading(true)

      const client_id = getClientId()

      console.log("📤 SAVE PAYLOAD:", {
        ...payload,
        client_id
      })

      await saveRewardConfig({
        ...payload,
        client_id
      })

      // update UI immediately
      setConfig(payload)

    } catch (err) {
      console.error("❌ Save config error:", err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return (
    <RewardsContext.Provider
      value={{
        config,
        loading,
        loadConfig,
        saveConfig
      }}
    >
      {children}
    </RewardsContext.Provider>
  )
}

export const useRewards = () => useContext(RewardsContext)