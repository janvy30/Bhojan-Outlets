import { ScrollView, StyleSheet } from "react-native"
import { useEffect, useState } from "react"
import QRGrid from "../../components/client/qr/QRGrid"
import QRHeader from "../../components/client/qr/QRHeader"
import QRStats from "../../components/client/qr/QRStats"
import { useBreakpoint } from "../../hooks/usebreakpoint"
import { useOutlet } from "../../context/OutletContext"  
import api from "../../services/api"                      

export default function QRScreen() {
  const { isSmallPhone, isMobile, isPhone } = useBreakpoint()
  const { selectedOutlet } = useOutlet()

  const [qrs, setQrs] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const padH = isSmallPhone ? 14 : isMobile ? 16 : 20
  const padT = isSmallPhone ? 12 : 20

  // 🔥 CENTRAL FETCH (FIXED)
  const fetchQRs = async () => {
    try {
      setLoading(true)

      const res = await api.get("/qr/list")
      const data = res.data

      const formatted = data.map((item: any, index: number) => ({
        id: item.qr_id || `${item.qr_image_path}-${index}`, 
        name: item.upi_id || "QR Payment",
        paymentType: item.upi_id || "-",
        uploadedBy: item.creator?.name || "-",
        uploadDate: item.created_at,
        image: `http://localhost:5000/${item.qr_image_path.replace(/\\/g, "/")}`, 
        fileName: item.qr_image_path?.split("/").pop(),
        status: item.is_active ? "active" : "inactive",
        is_active: item.is_active,
      }))

      setQrs(formatted)
    } catch (err) {
      console.error("FETCH ERROR:", err)
    } finally {
      setLoading(false)
    }
  }

  // CRITICAL — LISTEN TO OUTLET CHANGE
  useEffect(() => {
    if (selectedOutlet?.client_id) {
      fetchQRs()
    }
  }, [selectedOutlet]) 

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingHorizontal: padH,
          paddingTop: padT,
          paddingBottom: isPhone ? 20 : 40,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <QRHeader onUploadSuccess={fetchQRs} />

      <QRStats qrs={qrs} />

      <QRGrid qrs={qrs} onRefresh={fetchQRs} />

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  content: {
    flexGrow: 1,
  },
})
