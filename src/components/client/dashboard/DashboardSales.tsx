import { StyleSheet, Text, View } from "react-native"
import Svg, { Path, Polyline, Line, Circle } from "react-native-svg"

function CartIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="9" cy="21" r="1" />
      <Circle cx="20" cy="21" r="1" />
      <Path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </Svg>
  )
}

function DollarIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Line x1="12" y1="1" x2="12" y2="23" />
      <Path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </Svg>
  )
}

function TrendingUpIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <Polyline points="17 6 23 6 23 12" />
    </Svg>
  )
}

export default function DashboardSales() {
  return (
    <View style={styles.card}>

      <Text style={styles.title}>Sales & Gross Overview</Text>

      <View style={styles.section}>

        <Text style={styles.sectionTitle}>Today</Text>

        <View style={styles.row}>
          <CartIcon />
          <Text style={styles.label}>Transactions</Text>
          <Text style={styles.value}>145</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <DollarIcon />
          <Text style={styles.label}>Revenue</Text>
          <Text style={styles.green}>$28,450.50</Text>
        </View>

        <View style={styles.divider} />

        <View style={[styles.row, styles.lastRow]}>
          <TrendingUpIcon />
          <Text style={styles.label}>Gross Profit</Text>
          <Text style={styles.orange}>$26,320.75</Text>
        </View>

      </View>

    </View>
  )
}

const styles = StyleSheet.create({

  card: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 2
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#111827"
  },

  section: {},

  sectionTitle: {
    fontWeight: "600",
    marginBottom: 14,
    color: "#374151",
    fontSize: 14
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13
  },

  lastRow: {
    paddingBottom: 0
  },

  divider: {
    height: 1,
    backgroundColor: "#f3f4f6"
  },

  label: {
    flex: 1,
    marginLeft: 10,
    color: "#374151",
    fontSize: 14
  },

  value: {
    fontWeight: "600",
    color: "#111827",
    fontSize: 14
  },

  green: {
    color: "#16a34a",
    fontWeight: "600",
    fontSize: 14
  },

  orange: {
    color: "#f97316",
    fontWeight: "600",
    fontSize: 14
  }

})