import { useState } from "react"
import {
  Image,
  Linking,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from "react-native"
import Svg, { Path, Rect, Line, Polyline, Circle, Trash2 } from "react-native-svg"

import { useQRCodes } from "../../../context/QRCodesContext"

// SVG Icon Components
const GridIcon = ({ size = 42, color = "#9ca3af" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="3" width="7" height="7" />
    <Rect x="14" y="3" width="7" height="7" />
    <Rect x="14" y="14" width="7" height="7" />
    <Rect x="3" y="14" width="7" height="7" />
  </Svg>
)

const CreditCardIcon = ({ size = 14, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <Line x1="1" y1="10" x2="23" y2="10" />
  </Svg>
)

const UserIcon = ({ size = 14, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <Circle cx="12" cy="7" r="4" />
  </Svg>
)

const CalendarIcon = ({ size = 14, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <Line x1="16" y1="2" x2="16" y2="6" />
    <Line x1="8" y1="2" x2="8" y2="6" />
    <Line x1="3" y1="10" x2="21" y2="10" />
  </Svg>
)

const EyeIcon = ({ size = 16, color = "#2563eb" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <Circle cx="12" cy="12" r="3" />
  </Svg>
)

const DownloadIcon = ({ size = 16, color = "#16a34a" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <Polyline points="7 10 12 15 17 10" />
    <Line x1="12" y1="15" x2="12" y2="3" />
  </Svg>
)

const TrashIcon = ({ size = 16, color = "white" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Polyline points="3 6 5 6 21 6" />
    <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <Path d="M10 11v6" />
    <Path d="M14 11v6" />
    <Path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Svg>
)

export default function QRCard({ qr }: any) {

  const { toggleStatus, deleteQR } = useQRCodes()
  const [showQR, setShowQR] = useState(false)

  const isActive = qr.status === "active"

  const formatDate = (dateString: string) => {
    if (!dateString) return ""
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    if (dateString.includes("-") && dateString.split("-")[0].length === 4) {
      const [year, month, day] = dateString.split("-")
      const monthText = months[parseInt(month) - 1]
      return `${year}-${monthText}-${day}`
    }
    if (dateString.includes("-") && dateString.split("-")[1].length === 3) {
      const [day, month, year] = dateString.split("-")
      return `${year}-${month}-${day}`
    }
    return dateString
  }

  const getFileType = () => {
    const name = qr.fileName || ""
    const ext = name.split(".").pop()?.toLowerCase()
    if (["png", "jpg", "jpeg"].includes(ext)) return "image"
    if (["pdf", "doc", "docx"].includes(ext)) return "document"
    return "other"
  }

  const fileType = getFileType()

  const handleView = () => {
    if (fileType === "image") {
      setShowQR(!showQR)
    } else {
      Linking.openURL(qr.image)
    }
  }

  return (
    <View style={styles.card}>

      {/* Status Badge */}
      <View style={[styles.badge, isActive ? styles.activeBadge : styles.inactiveBadge]}>
        <Text style={[styles.badgeText, isActive ? styles.activeText : styles.inactiveText]}>
          {isActive ? "Active" : "Inactive"}
        </Text>
      </View>

      {/* Preview */}
      <View style={styles.previewBox}>
        {showQR && fileType === "image" ? (
          <Image source={{ uri: qr.image }} style={styles.image} />
        ) : (
          <View style={styles.hiddenBox}>
            <GridIcon size={42} color="#9ca3af" />
            <Text style={styles.hiddenText}>QR Hidden</Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text style={styles.title}>{qr.name}</Text>

      {/* Details */}
      <View style={styles.infoRow}>
        <CreditCardIcon size={14} color="#6b7280" />
        <Text style={styles.detail}>Payment: {qr.paymentType}</Text>
      </View>

      <View style={styles.infoRow}>
        <UserIcon size={14} color="#6b7280" />
        <Text style={styles.detail}>Uploaded by: {qr.uploadedBy}</Text>
      </View>

      <View style={styles.infoRow}>
        <CalendarIcon size={14} color="#6b7280" />
        <Text style={styles.detail}>{formatDate(qr.uploadDate)}</Text>
      </View>

      {/* Status Toggle */}
      <View style={styles.statusRow}>
        <Text style={styles.statusText}>Status</Text>
        <Switch value={isActive} onValueChange={() => toggleStatus(qr.id)} />
      </View>

      {/* Actions */}
      <View style={styles.actions}>

        <TouchableOpacity style={styles.viewBtn} onPress={handleView}>
          <EyeIcon size={16} color="#2563eb" />
          <Text style={styles.viewText}>
            {fileType === "image" ? (showQR ? "Hide" : "Open") : "Open"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.downloadBtn}>
          <DownloadIcon size={16} color="#16a34a" />
          <Text style={styles.downloadText}>Download</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteQR(qr.id)}>
          <TrashIcon size={16} color="white" />
        </TouchableOpacity>

      </View>

    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 320,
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
    height: 110,
    marginBottom: 14
  },
  image: { width: 100, height: 100 },
  hiddenBox: { alignItems: "center", justifyContent: "center" },
  hiddenText: { marginTop: 6, fontSize: 12, color: "#9ca3af" },
  title: { fontWeight: "700", fontSize: 16, marginBottom: 10 },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  detail: { marginLeft: 6, fontSize: 13, color: "#374151" },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10
  },
  statusText: { fontWeight: "600" },
  actions: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6
  },
  viewText: { marginLeft: 6, color: "#2563eb", fontWeight: "600" },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dcfce7",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6
  },
  downloadText: { marginLeft: 6, color: "#16a34a", fontWeight: "600" },
  deleteBtn: {
    backgroundColor: "#ef4444",
    padding: 8,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center"
  }
})