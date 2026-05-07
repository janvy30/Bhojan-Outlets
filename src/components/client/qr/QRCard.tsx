import { useState } from "react"
import {
  Image,
  Linking,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import Svg, { Path, Rect, Line, Polyline, Circle } from "react-native-svg"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import api from "../../../services/api"

// ─── ICONS SAME ─────────────────────────

const GridIcon = ({ size = 42, color = "#9ca3af" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Rect x="3" y="3" width="7" height="7" />
    <Rect x="14" y="3" width="7" height="7" />
    <Rect x="14" y="14" width="7" height="7" />
    <Rect x="3" y="14" width="7" height="7" />
  </Svg>
)

const CreditCardIcon = ({ size = 14, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Rect x="1" y="4" width="22" height="16" rx="2" />
    <Line x1="1" y1="10" x2="23" y2="10" />
  </Svg>
)

const UserIcon = ({ size = 14, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <Circle cx="12" cy="7" r="4" />
  </Svg>
)

const CalendarIcon = ({ size = 14, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Rect x="3" y="4" width="18" height="18" rx="2" />
    <Line x1="16" y1="2" x2="16" y2="6" />
    <Line x1="8" y1="2" x2="8" y2="6" />
    <Line x1="3" y1="10" x2="21" y2="10" />
  </Svg>
)

const EyeIcon = ({ size = 16, color = "#2563eb" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <Circle cx="12" cy="12" r="3" />
  </Svg>
)

const DownloadIcon = ({ size = 16, color = "#16a34a" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Path d="M21 15v4a2 2 0 0 1-2 2H5" />
    <Polyline points="7 10 12 15 17 10" />
  </Svg>
)

const TrashIcon = ({ size = 16, color = "white" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <Polyline points="3 6 21 6" />
    <Path d="M19 6l-1 14H6L5 6" />
  </Svg>
)

// ─── COMPONENT ─────────────────────────

export default function QRCard({ qr, onRefresh }: any) {
  const [previewVisible, setPreviewVisible] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const { isSmallPhone, isMobile } = useBreakpoint()
  const [confirmType, setConfirmType] = useState<"toggle" | "delete" | null>(null)
  const [pendingStatus, setPendingStatus] = useState<boolean | null>(null)

  const isActive = qr.status === "active"

  const fileType = qr.fileName?.includes("pdf") ? "document" : "image"

  //  Trigger toggle popup instead of direct action
  const handleTogglePress = () => {
    setPendingStatus(!isActive)
    setConfirmType("toggle")
  }

  // Trigger delete popup instead of direct delete
  const handleDeletePress = () => {
    setConfirmType("delete")
  }

  // Final confirmation handler (real API calls happen here)
  const handleConfirm = async () => {
    try {
      if (confirmType === "toggle") {
        await api.put(`/qr/toggle/${qr.id}`)
      }

      if (confirmType === "delete") {
        await api.delete(`/qr/delete/${qr.id}`)
      }

      onRefresh && onRefresh()
    } catch (err) {
      console.error("Action error:", err)
    } finally {
      setConfirmType(null)
    }
  }

  // 👇 ONLY CHANGE - Modified handleView function
  const handleView = () => {
    // Check if QR is inactive
    if (!isActive) {
      setErrorMessage("This QR code is deactivated and cannot be viewed.")
      return
    }

    // If active, proceed normally
    if (fileType === "image") {
      setPreviewVisible(true)
    } else {
      window.open(qr.image, "_blank")
    }
  }

const handleDownload = async () => {
  try {
    const response = await fetch(qr.image)
    const blob = await response.blob()

    const url = window.URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = qr.fileName || "qr-file"
    document.body.appendChild(a)
    a.click()
    a.remove()

    window.URL.revokeObjectURL(url)
  } catch (err) {
    console.error("Download error:", err)
  }
}

  const previewSize = isSmallPhone ? 90 : isMobile ? 100 : 110

  return (
  <View style={{ position: "relative" }}>

    {/* ─── CARD ─── */}
    <View style={styles.card}>

      {/* Badge */}
      <View style={[styles.badge, isActive ? styles.activeBadge : styles.inactiveBadge]}>
        <Text style={[styles.badgeText, isActive ? styles.activeText : styles.inactiveText]}>
          {isActive ? "Active" : "Inactive"}
        </Text>
      </View>

      {/* Preview */}
      <View style={styles.previewBox}>
        <View style={styles.hiddenBox}>
          <GridIcon />
          <Text style={styles.hiddenText}>QR Preview</Text>
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title}>{qr.name}</Text>

      {/* Info */}
      <View style={styles.infoRow}>
        <CreditCardIcon />
        <Text style={styles.detail}>Payment: {qr.paymentType}</Text>
      </View>
      
      {/* Title 
      <View style={styles.infoRow}>
        <UserIcon />
        <Text style={styles.detail}>Uploaded by: {qr.uploadedBy}</Text>
      </View> */}

      <View style={styles.infoRow}>
        <CalendarIcon />
        <Text style={styles.detail}>
          {qr.uploadDate?.split("T")[0]}
        </Text>
      </View>

      {/* Toggle */}
      <View style={styles.statusRow}>
        <Text style={styles.statusText}>Status</Text>
        <Switch value={isActive} onValueChange={handleTogglePress} />
      </View>

      {/* Actions */}
      <View style={styles.actions}>

        <TouchableOpacity style={styles.viewBtn} onPress={handleView}>
          <EyeIcon />
          <Text style={styles.viewText}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.downloadBtn} onPress={handleDownload}>
          <DownloadIcon />
          <Text style={styles.downloadText}>Download</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeletePress}>
          <TrashIcon />
        </TouchableOpacity>

      </View>

    </View>

    {/* ─── PREVIEW OVERLAY ─── */}
    {previewVisible && (
      <View style={styles.previewOverlay}>
        <TouchableOpacity
          style={styles.previewClose}
          onPress={() => setPreviewVisible(false)}
        >
          <Text style={{ color: "#fff", fontSize: 18 }}>Close</Text>
        </TouchableOpacity>

        <Image
          source={{ uri: qr.image }}
          style={styles.previewImage}
          resizeMode="contain"
        />
      </View>
    )}

    {/* ─── ERROR MESSAGE MODAL ─── */}
    {errorMessage && (
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>Access Denied</Text>
          <Text style={styles.modalDesc}>{errorMessage}</Text>
          
          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => setErrorMessage(null)}
            >
              <Text style={styles.confirmText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )}

    {confirmType && (
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>

          <Text style={styles.modalTitle}>
            {confirmType === "delete"
              ? "Delete QR Code?"
              : pendingStatus
              ? "Activate QR Code?"
              : "Deactivate QR Code?"}
          </Text>

          <Text style={styles.modalDesc}>
            {confirmType === "delete"
              ? "This action cannot be undone."
              : "Are you sure you want to change status?"}
          </Text>

          <View style={styles.modalActions}>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setConfirmType(null)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handleConfirm}
            >
              <Text style={styles.confirmText}>Confirm</Text>
            </TouchableOpacity>

          </View>

        </View>
      </View>
    )}

  </View>
)
}

// ─── STYLES (REFERENCE DESIGN APPLIED) ─────────────────────────

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },

  badge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6
  },
  activeBadge: { backgroundColor: "#dcfce7" },
  inactiveBadge: { backgroundColor: "#fee2e2" },
  badgeText: { fontSize: 12, fontWeight: "600" },
  activeText: { color: "#16a34a" },
  inactiveText: { color: "#dc2626" },

  previewBox: {
    alignItems: "center",
    justifyContent: "center",
    height: 120,
    marginBottom: 14
  },

  hiddenBox: { alignItems: "center" },
  hiddenText: { marginTop: 6, fontSize: 12, color: "#9ca3af" },

  title: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 10
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4
  },

  detail: {
    marginLeft: 6,
    fontSize: 13,
    color: "#374151"
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10
  },

  statusText: { fontWeight: "600" },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14
  },

  viewBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dbeafe",
    paddingVertical: 10,
    borderRadius: 8
  },

  viewText: {
    marginLeft: 6,
    color: "#2563eb",
    fontWeight: "600",
    fontSize: 13
  },

  downloadBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dcfce7",
    paddingVertical: 10,
    borderRadius: 8
  },

  downloadText: {
    marginLeft: 6,
    color: "#16a34a",
    fontWeight: "600",
    fontSize: 13
  },

  deleteBtn: {
  width: 44,              
  height: 44,             
  backgroundColor: "#ef4444",
  borderRadius: 8,
  alignItems: "center",
  justifyContent: "center"
},

  previewOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.9)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999,
},

previewImage: {
  width: "90%",
  height: "80%",
},

previewClose: {
  position: "absolute",
  top: 40,
  right: 20,
  zIndex: 1000,
},

modalOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999
},

modalBox: {
  width: "85%",
  backgroundColor: "#fff",
  borderRadius: 12,
  padding: 20
},

modalTitle: {
  fontSize: 16,
  fontWeight: "700",
  marginBottom: 8
},

modalDesc: {
  fontSize: 13,
  color: "#6b7280",
  marginBottom: 16
},

modalActions: {
  flexDirection: "row",
  justifyContent: "flex-end",
  gap: 10
},

cancelBtn: {
  paddingHorizontal: 14,
  paddingVertical: 8,
  backgroundColor: "#e5e7eb",
  borderRadius: 6
},

confirmBtn: {
  paddingHorizontal: 14,
  paddingVertical: 8,
  backgroundColor: "#ef4444",
  borderRadius: 6
},

cancelText: {
  color: "#111827",
  fontWeight: "600"
},

confirmText: {
  color: "#fff",
  fontWeight: "600"
},
})