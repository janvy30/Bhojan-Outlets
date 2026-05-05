import { StyleSheet, Text, View } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

export default function RewardsStats() {
  const { isSmallPhone, isMobile, isPhone, isTablet, cardPadding } = useBreakpoint()

  const stats = [
    { label: "Total Orders",    value: "8",        sub: "All time orders" },
    { label: "Total Revenue",   value: "₹2055.99", sub: "From all orders" },
    { label: "Rewards Given",   value: "0",        sub: "Total points awarded" },
    { label: "Avg Order Value", value: "₹257.00",  sub: "Per order average" },
  ]

  /**
   * Layout:
   * - Small phones: 2x2 grid
   * - Mobile:       2x2 grid
   * - Large phones: 2x2 grid
   * - Tablets+:     4 in a row
   */
  const getCardWidth = () => {
    if (isPhone) return "47.5%"  // 2 columns
    return undefined              // flex: 1 for 4 columns
  }

  const cardWidth  = getCardWidth()
  const gap        = isSmallPhone ? 8 : isMobile ? 10 : isTablet ? 14 : 20
  const valueSize  = isSmallPhone ? 18 : isMobile ? 20 : 22
  const labelSize  = isSmallPhone ? 11 : isMobile ? 12 : 13
  const subSize    = isSmallPhone ? 10 : 12

  return (
    <View style={[styles.row, { gap, marginBottom: isSmallPhone ? 16 : 25 }]}>
      {stats.map((item, index) => (
        <View
          key={index}
          style={[
            styles.card,
            { padding: cardPadding },
            cardWidth ? { width: cardWidth, flex: undefined as any } : { flex: 1 },
          ]}
        >
          <Text style={[styles.label, { fontSize: labelSize }]}>{item.label}</Text>
          <Text style={[styles.value, { fontSize: valueSize }]}>{item.value}</Text>
          <Text style={[styles.sub, { fontSize: subSize }]}>{item.sub}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    minWidth: 130,
  },
  label: {
    color: "#6b7280",
  },
  value: {
    fontWeight: "700",
    marginVertical: 6,
    color: "#111827",
  },
  sub: {
    color: "#9CA3AF",
  },
})