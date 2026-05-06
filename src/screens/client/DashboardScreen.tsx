import { ScrollView, StyleSheet, Text, View } from "react-native"
import DashboardActivity from "../../components/client/dashboard/DashboardActivity"
import DashboardSales from "../../components/client/dashboard/DashboardSales"
import DashboardStats from "../../components/client/dashboard/DashboardStats"
import { useBreakpoint } from "../../hooks/usebreakpoint"

export default function DashboardScreen() {
  const { isSmallPhone, isMobile, isPhone, isTablet, spacing } = useBreakpoint()

  const titleSize    = isSmallPhone ? 20 : isMobile ? 22 : isTablet ? 24 : 26
  const subtitleSize = isSmallPhone ? 12 : 14
  const padH         = isSmallPhone ? 14 : isMobile ? 16 : 20
  const padT         = isSmallPhone ? 14 : 20
  const bottomGap    = isSmallPhone ? 10 : isMobile ? 12 : 16

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: padH, paddingTop: padT },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { marginBottom: isSmallPhone ? 16 : 24 }]}>
        <Text style={[styles.title, { fontSize: titleSize }]}>Dashboard Overview</Text>
        <Text style={[styles.subtitle, { fontSize: subtitleSize }]}>
          Welcome back, Admin! Here's what's happening today.
        </Text>
      </View>

      {/* Stats cards — 2×2 on phone, 4-col on tablet+ */}
      <DashboardStats />

      {/* Activity + Sales:
            Phone (<768):    stacked vertically
            Tablet+ (≥768): side by side — Activity 55%, Sales 45% */}
      {isPhone ? (
        <View style={{ gap: bottomGap }}>
          <DashboardActivity />
          <DashboardSales />
        </View>
      ) : (
        <View style={[styles.bottomRow, { gap: bottomGap }]}>
          <View style={styles.activityCol}>
            <DashboardActivity />
          </View>
          <View style={styles.salesCol}>
            <DashboardSales />
          </View>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  header: {},
  title: {
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 6,
  },
  subtitle: {
    color: "#6b7280",
    lineHeight: 20,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  activityCol: {
    flex: 55,
  },
  salesCol: {
    flex: 45,
  },
})
