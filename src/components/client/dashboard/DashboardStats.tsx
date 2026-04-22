import { StyleSheet, View, useWindowDimensions } from "react-native"
import StatsCard from "./StatsCard"

export default function DashboardStats() {
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  return (
    <View style={[styles.row, isMobile && styles.rowMobile]}>

      <View style={[styles.cardWrap, isMobile && styles.cardWrapMobile]}>
        <StatsCard
          title="Total Staff"
          value="24"
          subtitle="+ 13 this month"
          color="#2563eb"
          icon="users"
        />
      </View>

      <View style={[styles.cardWrap, isMobile && styles.cardWrapMobile]}>
        <StatsCard
          title="Active Users"
          value="22"
          subtitle="91.7% active"
          color="#16a34a"
          icon="user-check"
        />
      </View>

      <View style={[styles.cardWrap, isMobile && styles.cardWrapMobile]}>
        <StatsCard
          title="Inactive Users"
          value="2"
          subtitle="8.3% inactive"
          color="#ef4444"
          icon="user-x"
        />
      </View>

      <View style={[styles.cardWrap, isMobile && styles.cardWrapMobile]}>
        <StatsCard
          title="Total Reports"
          value="156"
          subtitle="+ 12 this week"
          color="#7c3aed"
          icon="file-text"
        />
      </View>

    </View>
  )
}

const styles = StyleSheet.create({

  // Desktop: single row
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },

  // Mobile: wrap into 2x2 grid
  rowMobile: {
    gap: 10,
  },

  // Desktop: each card takes equal space
  cardWrap: {
    flex: 1,
    minWidth: 150,
  },

  // Mobile: 2 per row (account for gap)
  cardWrapMobile: {
    flex: undefined,
    width: "47.5%",
  },

})