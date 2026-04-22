import { useState } from "react"
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native"

import UploadQRModal from "./UploadQRModal"

export default function QRHeader() {

  const [open, setOpen] = useState(false)
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  return (
    <>
      <View style={[styles.header, isMobile && styles.headerMobile]}>

        <View style={styles.titleBlock}>
          <Text style={[styles.title, isMobile && styles.titleMobile]}>
            QR Code Management
          </Text>
          <Text style={styles.subtitle}>
            Upload and manage payment QR codes for your billing system
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, isMobile && styles.buttonMobile]}
          onPress={() => setOpen(true)}
        >
          <Text style={styles.btnText}>+ Upload New QR Code</Text>
        </TouchableOpacity>

      </View>

      <UploadQRModal visible={open} onClose={() => setOpen(false)} />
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

  // Mobile: stack title above button
  headerMobile: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 14,
  },

  titleBlock: {
    flex: 1,
  },
  headerMobile: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
  },

  titleMobile: {
    fontSize: 20,
  },

  subtitle: {
    color: "#6b7280",
    marginTop: 4,
    fontSize: 13,
  },

  button: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },

  // Full width on mobile for easy tap
  buttonMobile: {
    width: "100%",
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },

})