import { useEffect } from "react"
import { StyleSheet, ScrollView, Text, View, ActivityIndicator } from "react-native"

import RewardsConfigCard from "../../components/client/rewards/RewardsConfigCard"
import RewardsStats from "../../components/client/rewards/RewardsStats"
import { useRewards } from "../../context/RewardsContext"
import { useBreakpoint } from "../../hooks/usebreakpoint"
import { useOutlet } from "../../context/OutletContext"


export default function RewardsScreen() {

  const { loadConfig, loading } = useRewards()
  const { selectedOutlet } = useOutlet()
  const { isSmallPhone, isMobile, isPhone, isTablet, spacing } = useBreakpoint()

  //  LOAD DATA WHEN SCREEN OPENS
useEffect(() => {

  if (!selectedOutlet?.client_id) {
    return
  }

  console.log(
    "RewardsScreen refetch →",
    selectedOutlet.client_id
  )

  loadConfig(selectedOutlet.client_id)

}, [selectedOutlet])

  const padH    = isSmallPhone ? 14 : isMobile ? 16 : isTablet ? 20 : 24
  const padT    = isSmallPhone ? 12 : 16
  const titleSz = isSmallPhone ? 22 : isMobile ? 24 : 28
  const subSz   = isSmallPhone ? 12 : 14

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: padH, paddingTop: padT },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { marginBottom: isSmallPhone ? 16 : 23 }]}>
        <Text style={[styles.title, { fontSize: titleSz }]}>Rewards</Text>
        <Text style={[styles.subtitle, { fontSize: subSz }]}>
          Manage loyalty rewards and customer benefits
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#0852f2" />
        </View>
      ) : (
        <>
          <RewardsStats />
          <RewardsConfigCard />
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fb",
  },
  content: {
    paddingBottom: 40,
  },
  header: {},
  title: {
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    color: "#6b7280",
  },
  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 60,
  },
})
