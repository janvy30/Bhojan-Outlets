import { useState } from "react"
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import UploadQRModal from "./UploadQRModal"

export default function QRHeader({ onUploadSuccess }: any) {
  const [open, setOpen] = useState(false)
  const { isPhone, isMobile, isSmallPhone, isTablet } = useBreakpoint()

  const titleSize    = isSmallPhone ? 18 : isMobile ? 20 : isTablet ? 22 : 24
  const subtitleSize = isSmallPhone ? 11 : isMobile ? 12 : 13
  const btnPadH      = isSmallPhone ? 12 : 16
  const btnPadV      = isSmallPhone ? 8 : 10
  const btnFontSize  = isSmallPhone ? 13 : 14

  const handleClose = () => {
    setOpen(false)
  }

  const handleSuccess = () => {
    setOpen(false)

    // 🔥 trigger parent refresh
    if (onUploadSuccess) {
      onUploadSuccess()
    }
  }

  return (
    <>
      <View
        style={[
          styles.header,
          isPhone && styles.headerPhone,
        ]}
      >

        <View style={[styles.titleBlock, isPhone && styles.titleBlockPhone]}>
          <Text style={[styles.title, { fontSize: titleSize }]}>
            QR Code Management
          </Text>
          <Text style={[styles.subtitle, { fontSize: subtitleSize }]}>
            Upload and manage payment QR codes for your billing system
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            { paddingHorizontal: btnPadH, paddingVertical: btnPadV },
            isPhone && styles.buttonPhone,
          ]}
          onPress={() => setOpen(true)}
          activeOpacity={0.8}
        >
          <Text style={[styles.btnText, { fontSize: btnFontSize }]}>
            Upload New QR Code
          </Text>
        </TouchableOpacity>

      </View>

      {/* 🔥 PASS SUCCESS HANDLER */}
      <UploadQRModal
        visible={open}
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerPhone: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    marginRight: 12,
  },
  titleBlockPhone: {
    flex: 0,
    marginRight: 0,
    width: "100%",
  },
  title: {
    fontWeight: "bold",
    color: "#111827",
  },
  subtitle: {
    color: "#6b7280",
    marginTop: 4,
  },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 8,
    flexShrink: 0,
  },
  buttonPhone: {
    width: "100%",
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "600",
  },
})