import { StyleSheet, Text, View } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

export default function QRStats({ qrs = [] }: any) {
  const { isSmallPhone, isMobile, isTablet } = useBreakpoint()

  // 🔥 SAFE CALCULATIONS (handles undefined/null)
  const total = qrs.length

  const active = qrs.filter((q: any) => {
    return q.status === "active" || q.is_active === true
  }).length

  const inactive = qrs.filter((q: any) => {
    return q.status === "inactive" || q.is_active === false
  }).length

  // 🔥 UI — UNTOUCHED
  const gap         = isSmallPhone ? 8 : isMobile ? 10 : 16
  const cardPadding = isSmallPhone ? 12 : isMobile ? 14 : 20
  const numSize     = isSmallPhone ? 18 : isMobile ? 20 : 22
  const labelSize   = isSmallPhone ? 11 : isMobile ? 12 : 13

  const cardMinWidth = isSmallPhone ? "100%" : isMobile ? "30%" : 140

  return (
    <View style={[styles.container, { gap, marginBottom: isMobile ? 14 : 20 }]}>

      <View style={[styles.card, { padding: cardPadding, minWidth: cardMinWidth as any }]}>
        <Text style={[styles.number, { fontSize: numSize }]}>{total}</Text>
        <Text style={[styles.label, { fontSize: labelSize }]}>Total QR Codes</Text>
      </View>

      <View style={[styles.card, { padding: cardPadding, minWidth: cardMinWidth as any, borderColor: "#16a34a" }]}>
        <Text style={[styles.number, { fontSize: numSize }]}>{active}</Text>
        <Text style={[styles.label, { fontSize: labelSize }]}>Active QR Codes</Text>
      </View>

      <View style={[styles.card, { padding: cardPadding, minWidth: cardMinWidth as any, borderColor: "#dc2626" }]}>
        <Text style={[styles.number, { fontSize: numSize }]}>{inactive}</Text>
        <Text style={[styles.label, { fontSize: labelSize }]}>Inactive QR Codes</Text>
      </View>

    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  card: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  number: {
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  label: {
    color: "#6b7280",
  },
})