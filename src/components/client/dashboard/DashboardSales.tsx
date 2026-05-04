import { StyleSheet, Text, View } from "react-native"
import Svg, { Path, Line, Circle, Polyline } from "react-native-svg"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

function CartIcon({ size = 15 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="9" cy="21" r="1" />
      <Circle cx="20" cy="21" r="1" />
      <Path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </Svg>
  )
}

function DollarIcon({ size = 15 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Line x1="12" y1="1" x2="12" y2="23" />
      <Path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </Svg>
  )
}

function TrendingUpIcon({ size = 15 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <Polyline points="17 6 23 6 23 12" />
    </Svg>
  )
}

export default function DashboardSales() {
  const { isSmallPhone, isPhone, isTablet } = useBreakpoint()

  const cardPadding = isSmallPhone ? 12 : isPhone ? 14 : isTablet ? 18 : 22
  const titleSize   = isSmallPhone ? 13 : isPhone ? 14 : 16
  const labelSize   = isSmallPhone ? 12 : isPhone ? 13 : 14
  const valueSize   = isSmallPhone ? 12 : isPhone ? 13 : 14
  const iconSize    = isSmallPhone ? 13 : 15
  const rowPadV     = isSmallPhone ? 10 : 12

  return (
    <View style={[styles.card, { padding: cardPadding }]}>
      <Text style={[styles.title, { fontSize: titleSize, marginBottom: isPhone ? 12 : 18 }]}>
        Sales & Gross Overview
      </Text>

      <Text style={[styles.sectionTitle, { fontSize: labelSize, marginBottom: isPhone ? 8 : 12 }]}>
        Today
      </Text>

      <View style={[styles.row, { paddingVertical: rowPadV }]}>
        <CartIcon size={iconSize} />
        <Text style={[styles.label, { fontSize: labelSize }]}>Transactions</Text>
        <Text style={[styles.value, { fontSize: valueSize }]}>145</Text>
      </View>

      <View style={styles.divider} />

      <View style={[styles.row, { paddingVertical: rowPadV }]}>
        <DollarIcon size={iconSize} />
        <Text style={[styles.label, { fontSize: labelSize }]}>Revenue</Text>
        <Text style={[styles.green, { fontSize: valueSize }]}>$28,450.50</Text>
      </View>

      <View style={styles.divider} />

      <View style={[styles.row, { paddingVertical: rowPadV, paddingBottom: 0 }]}>
        <TrendingUpIcon size={iconSize} />
        <Text style={[styles.label, { fontSize: labelSize }]}>Gross Profit</Text>
        <Text style={[styles.orange, { fontSize: valueSize }]}>$26,320.75</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  title: {
    fontWeight: "bold",
    color: "#111827",
  },
  sectionTitle: {
    fontWeight: "600",
    color: "#374151",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    height: 1,
    backgroundColor: "#f3f4f6",
  },
  label: {
    flex: 1,
    marginLeft: 10,
    color: "#374151",
  },
  value: {
    fontWeight: "600",
    color: "#111827",
  },
  green: {
    color: "#16a34a",
    fontWeight: "600",
  },
  orange: {
    color: "#f97316",
    fontWeight: "600",
  },
})