import { StyleSheet, View, useWindowDimensions } from "react-native"
import { useQRCodes } from "../../../context/QRCodesContext"
import QRCard from "./QRCard"

export default function QRGrid() {
  const { qrs } = useQRCodes()
  const { width } = useWindowDimensions()   // ← add this
  const isMobile = width < 768              // ← add this
  const isTablet = width >= 768 && width < 1024  // ← add this

  return (
    <View style={styles.grid}>
      {qrs.map((qr: any) => (
        <View
          key={qr.id}
          style={[
            styles.cardWrap,
            isMobile && styles.cardWrapMobile,
            isTablet && styles.cardWrapTablet,
          ]}
        >
          <QRCard qr={qr} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
  },
  // Desktop: 3 per row (~31% each accounting for gap)
  cardWrap: {
    width: "31%",
  },
  // Tablet: 2 per row
  cardWrapTablet: {
    width: "47%",
  },
  // Mobile: full width
  cardWrapMobile: {
    width: "100%",
  },
})