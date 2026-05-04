import { StyleSheet, View, Text } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import QRCard from "./QRCard"

export default function QRGrid({ qrs = [], onRefresh }: any) {
  const {
    isSmallPhone,
    isMobile,
    isLargePhone,
    isFoldable,
    isTablet,
    isLargeTablet,
  } = useBreakpoint()

  /**
   * Card width per breakpoint:
   * (UNCHANGED — DO NOT TOUCH)
   */
  const getCardWidth = () => {
    if (isSmallPhone) return "100%"
    if (isMobile) return "100%"
    if (isFoldable) return "47.5%"
    if (isLargePhone) return "100%"
    if (isTablet) return "47.5%"
    if (isLargeTablet) return "31%"
    return "31%"
  }

  const cardWidth = getCardWidth()
  const gap = isSmallPhone ? 12 : isMobile ? 14 : isTablet ? 16 : 20

  // 🔥 EMPTY STATE (clean)
  if (!qrs || qrs.length === 0) {
    return (
      <View style={{ padding: 20 }}>
        <Text>No QR Codes found</Text>
      </View>
    )
  }

  return (
    <View style={[styles.grid, { gap }]}>
      {qrs.map((qr: any, index: number) => (
        <View
          key={`${qr.id}-${qr.fileName}-${index}`}
          style={[styles.cardWrap, { width: cardWidth }]}
        >
          <QRCard qr={qr} onRefresh={onRefresh} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cardWrap: {},
})