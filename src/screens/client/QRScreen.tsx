import { ScrollView, StyleSheet, useWindowDimensions } from "react-native"
import { QRCodesProvider } from "../../context/QRCodesContext"

import QRGrid from "../../components/client/qr/QRGrid"
import QRHeader from "../../components/client/qr/QRHeader"
import QRStats from "../../components/client/qr/QRStats"

export default function QRScreen() {
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  return (
    <QRCodesProvider>

      <ScrollView
        style={styles.container}
        contentContainerStyle={isMobile ? styles.mobileContent : styles.content}
      >

        <QRHeader />

        <QRStats />

        <QRGrid />

      </ScrollView>

    </QRCodesProvider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20
  },
  content: {
    flexGrow: 1,
  },
  mobileContent: {
    flexGrow: 1,
    paddingBottom: 12,
  }
})
