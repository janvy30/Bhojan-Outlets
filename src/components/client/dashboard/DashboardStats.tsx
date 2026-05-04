import { StyleSheet, View, ActivityIndicator } from "react-native"
import { useEffect, useState } from "react"

import StatsCard from "./StatsCard"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

import API from "../../../services/api"
import { getAccessToken } from "../../../utils/storage"
import { getSelectedOutlet } from "../../../utils/outletStore"

type Stats = {
  total: number
  active: number
  inactive: number
}

export default function DashboardStats() {
  const { isSmallPhone, isPhone, isTablet } = useBreakpoint()

  const [stats, setStats] = useState<Stats>({
    total: 0,
    active: 0,
    inactive: 0,
  })

  const [loading, setLoading] = useState(true)

  // TRACK CURRENT OUTLET
  const [selectedOutlet, setSelectedOutlet] = useState(getSelectedOutlet())

  // LISTEN FOR OUTLET CHANGE
  useEffect(() => {
    const interval = setInterval(() => {
      const latest = getSelectedOutlet()

      if (latest?.client_id !== selectedOutlet?.client_id) {
        console.log("🔄 Outlet changed → refetch stats")
        setSelectedOutlet(latest)
      }
    }, 500)

    return () => clearInterval(interval)
  }, [selectedOutlet])

  // FETCH STATS WHEN OUTLET CHANGES
  useEffect(() => {
    if (!selectedOutlet?.client_id) return

    const fetchStats = async () => {
      try {
        const token = await getAccessToken()

        if (!token) {
          console.log("⛔ No token yet, skipping stats call")
          return
        }

        setLoading(true)

        const res = await API.get("/users/stats")

        if (res?.data?.data) {
          setStats(res.data.data)
        }
      } catch (err) {
        console.error("DashboardStats ERROR:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [selectedOutlet])

  /**
   * Layout logic
   */
  const gap = isSmallPhone ? 8 : isPhone ? 10 : isTablet ? 12 : 14

  const cardStyle = isPhone
    ? { width: "48%" as const }
    : { flex: 1 }

  /**
   * Prevent division crash
   */
  const activePercent =
    stats.total > 0 ? ((stats.active / stats.total) * 100).toFixed(1) : "0"

  const inactivePercent =
    stats.total > 0 ? ((stats.inactive / stats.total) * 100).toFixed(1) : "0"

  const cards = [
    {
      title: "Total Staff",
      value: String(stats.total),
      subtitle: "All users",
      color: "#2563eb",
      icon: "users" as const,
    },
    {
      title: "Active Users",
      value: String(stats.active),
      subtitle: `${activePercent}% active`,
      color: "#16a34a",
      icon: "user-check" as const,
    },
    {
      title: "Inactive Users",
      value: String(stats.inactive),
      subtitle: `${inactivePercent}% inactive`,
      color: "#ef4444",
      icon: "user-x" as const,
    },
  ]

  if (loading) {
    return (
      <View style={[styles.loaderWrap, { marginBottom: 16 }]}>
        <ActivityIndicator size="small" />
      </View>
    )
  }

  return (
    <View style={[styles.grid, { gap, marginBottom: isPhone ? 12 : 16 }]}>
      {cards.map((card) => (
        <View key={card.title} style={[styles.cardWrap, cardStyle]}>
          <StatsCard {...card} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  cardWrap: {
    width: "100%",
  },
  loaderWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
})