import { useState } from "react"
import {
  Alert,
  Dimensions,
  Modal,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import Svg, { Path, Polyline, Line } from "react-native-svg"

import { useAuth } from "../../../context/AuthContext"
import {
  deleteUserAPI,
  toggleUserStatusAPI,
  updateUserAPI,
  GuestExpiredError,
} from "../../../services/user.service"
import { formatLastActive } from "../../../utils/dateUtils"
import EditUserModal from "./EditUserModal"
import { useBreakpoint } from "../../../hooks/usebreakpoint"


const formatDate = (date: string) => {
  if (!date) return "-"
  return new Date(date).toLocaleDateString("en-GB")
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────

function EditIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function TrashIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="3 6 5 6 21 6" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Line x1="10" y1="11" x2="10" y2="17" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
      <Line x1="14" y1="11" x2="14" y2="17" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

// ── Confirm Popup ─────────────────────────────────────────────────────────────

function ConfirmPopup({ visible, type, userName, onConfirm, onCancel }: {
  visible: boolean
  type: "delete" | "toggle-activate" | "toggle-deactivate" | "guest-expired"
  userName: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const { isSmallPhone, isMobile, isPhone } = useBreakpoint()
  if (!visible) return null

  const config = {
    "delete": {
      title: "Delete User", titleColor: "#DC2626", borderColor: "#FCA5A5",
      message: `Are you sure you want to delete "${userName}"?\nThis cannot be undone.`,
      confirmLabel: "Delete", confirmBg: "#DC2626",
    },
    "toggle-activate": {
      title: "Activate User", titleColor: "#16A34A", borderColor: "#86EFAC",
      message: `Activate "${userName}"?\nThey will regain access to the system.`,
      confirmLabel: "Activate", confirmBg: "#16A34A",
    },
    "toggle-deactivate": {
      title: "Deactivate User", titleColor: "#D97706", borderColor: "#FCD34D",
      message: `Deactivate "${userName}"?\nThey will lose access until reactivated.`,
      confirmLabel: "Deactivate", confirmBg: "#D97706",
    },
    "guest-expired": {
      title: "Guest Account Expired",
      titleColor: "#D97706",
      borderColor: "#FCD34D",
      message:
        "To reactivate it, please update the Valid From / Valid To dates.\n\n" +
        "Do you want to open Edit?",
      confirmLabel: "Open Edit",
      confirmBg: "#2563EB",
    },
  }[type]

  const screenW     = Dimensions.get("window").width
  const isVerySmall = screenW < 360
  const useFullW    = isSmallPhone || isMobile || isPhone
  const popupWidth  = useFullW ? Math.min(screenW * 0.9, 340) : 320
  const fontSize    = isVerySmall ? 11 : isSmallPhone ? 12 : 13
  const titleSize   = isVerySmall ? 14 : isSmallPhone ? 15 : 17
  const btnPadV     = isSmallPhone ? 10 : 12
  const btnPadH     = isSmallPhone ? 16 : 20

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={popupStyles.overlay}>
        <View
          style={[
            popupStyles.box,
            {
              width: popupWidth,
              borderTopColor: config.borderColor,
              padding: isSmallPhone ? 20 : 24,
            },
          ]}
        >
          <Text style={[popupStyles.title, { color: config.titleColor, fontSize: titleSize }]}>
            {config.title}
          </Text>
          <Text style={[popupStyles.message, { fontSize }]}>{config.message}</Text>

          <View style={[popupStyles.actions, useFullW && popupStyles.actionsCol]}>
            <TouchableOpacity
              style={[
                popupStyles.cancelBtn,
                useFullW && popupStyles.btnBlock,
                { paddingVertical: btnPadV, paddingHorizontal: btnPadH },
              ]}
              onPress={onCancel}
            >
              <Text style={[popupStyles.cancelText, { fontSize }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                popupStyles.confirmBtn,
                useFullW && popupStyles.btnBlock,
                { backgroundColor: config.confirmBg, paddingVertical: btnPadV, paddingHorizontal: btnPadH },
              ]}
              onPress={onConfirm}
            >
              <Text style={[popupStyles.confirmText, { fontSize }]}>{config.confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}


// ── Main Component ────────────────────────────────────────────────────────────

export default function UsersRow({ user, refresh, cardMode = false }: any) {
  const { userToken } = useAuth()
  const { isSmallPhone, isMobile } = useBreakpoint()
  const [popup, setPopup] = useState<null | "delete" | "toggle-activate" | "toggle-deactivate">(null)
  const [editModal, setEditModal] = useState(false)

  const iconBtnSize = isSmallPhone ? 30 : 34
  const iconSize    = isSmallPhone ? 14 : 16

 const handleToggleTap = () => {
  // If expired guest → skip toggle popup and open edit directly
 if (
  user.is_guest &&
  user.guest_end_at &&
  new Date(user.guest_end_at) < new Date() &&
  user.status !== "Active"
) {
  setPopup("guest-expired");
  return;
}

  // ✅ Normal flow
  setPopup(user.status === "Active" ? "toggle-deactivate" : "toggle-activate");
};

  // Handles both activate and deactivate confirmation, including GuestExpiredError
  const handleToggleConfirmed = async () => {
    setPopup(null)
    try {
      await toggleUserStatusAPI(user.id, userToken)
      refresh()
    } catch (err: any) {
      if (err instanceof GuestExpiredError) {
        setEditModal(true);
        return;
      }
      Alert.alert("Action Not Allowed", err.message)
    }
  }

  const handleDeleteConfirmed = async () => {
    setPopup(null)
    try {
      await deleteUserAPI(user.id, userToken)
      refresh()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdate = async (updatedUser: any) => {
    try {
      await updateUserAPI(user.id, updatedUser, userToken)
      refresh()
      setEditModal(false)
    } catch (err: any) {
      alert(err.message)
    }
  }

  // ── CARD MODE (mobile) — just the actions bar ─────────────────────────────
  if (cardMode) {
    return (
      <>
        <View style={styles.cardActions}>
          <Switch
            value={user.status === "Active"}
            onValueChange={handleToggleTap}
            trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
            thumbColor={user.status === "Active" ? "#2563EB" : "#9CA3AF"}
          />
          <TouchableOpacity style={styles.iconBtn} onPress={() => setEditModal(true)}>
            <EditIcon />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, styles.iconBtnDelete]}
            onPress={() => setPopup("delete")}
          >
            <TrashIcon />
          </TouchableOpacity>
        </View>

        {popup && (
          <ConfirmPopup
            visible type={popup} userName={user.name}
            onConfirm={
            popup === "delete"
              ? handleDeleteConfirmed
              : popup === "guest-expired"
              ? () => {
                  setPopup(null);
                  setEditModal(true);
                }
              : handleToggleConfirmed
          }
            onCancel={() => setPopup(null)}
          />
        )}
        <EditUserModal
          visible={editModal} user={user}
          onClose={() => setEditModal(false)} onSave={handleUpdate}
        />
      </>
    )
  }

  // ── FULL TABLE ROW (desktop) ──────────────────────────────────────────────
  return (
    <>
      <View style={styles.row}>
        <View style={styles.colName}>
          <Text style={styles.cell} numberOfLines={1}>{user.name}</Text>
        </View>
        <View style={styles.colRole}>
          <Text style={styles.cell} numberOfLines={1}>{user.role}</Text>
        </View>
        <View style={styles.colPhone}>
          <Text style={styles.cell} numberOfLines={1}>{user.phone}</Text>
        </View>
        <View style={styles.colEmail}>
          <Text style={styles.cell} numberOfLines={1}>{user.email}</Text>
        </View>
        <View style={styles.colStatus}>
          <Text style={[styles.status, user.status === "Active" ? styles.active : styles.inactive]}>
            {user.status}
          </Text>
        </View>
        <View style={styles.colDate}>
          <Text style={styles.cell}>{formatDate(user.dateJoined)}</Text>
        </View>
        <View style={styles.colLast}>
          <Text style={styles.cell}>
            {user.status === "Active" ? "Now" : formatLastActive(user.lastActive)}
          </Text>
        </View>
        <View style={styles.colToggle}>
          <Switch
            value={user.status === "Active"}
            onValueChange={handleToggleTap}
            trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
            thumbColor={user.status === "Active" ? "#2563EB" : "#9CA3AF"}
          />
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.iconBtn, { width: iconBtnSize, height: iconBtnSize }]}
            onPress={() => setEditModal(true)}
          >
            <EditIcon size={iconSize} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, styles.iconBtnDelete, { width: iconBtnSize, height: iconBtnSize }]}
            onPress={() => setPopup("delete")}
          >
            <TrashIcon size={iconSize} />
          </TouchableOpacity>
        </View>
      </View>

      {popup && (
        <ConfirmPopup
          visible
          type={popup}
          userName={user.name}
          onConfirm={popup === "delete" ? handleDeleteConfirmed : handleToggleConfirmed}
          onCancel={() => setPopup(null)}
        />
      )}
      <EditUserModal
        visible={editModal}
        user={user}
        onClose={() => setEditModal(false)}
        onSave={handleUpdate}
      />
    </>
  )
}

// ── Popup Styles ──────────────────────────────────────────────────────────────

const popupStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  box: {
    backgroundColor: "#fff",
    borderRadius: 14,
    alignItems: "center",
    borderTopWidth: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  title:   { fontWeight: "700", marginBottom: 10, textAlign: "center" },
  message: { color: "#6B7280", textAlign: "center", lineHeight: 20, marginBottom: 22 },
  actions: { flexDirection: "row", gap: 10, width: "100%", justifyContent: "center" },
  actionsCol: { flexDirection: "column-reverse", gap: 10 },
  btnBlock: { width: "100%", alignItems: "center" },
  cancelBtn: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
    flex: 1,
    alignItems: "center",
  },
  cancelText:  { color: "#374151", fontWeight: "600" },
  confirmBtn:  { borderRadius: 8, flex: 1, alignItems: "center" },
  confirmText: { color: "#fff", fontWeight: "700" },
})

// ── Row Styles ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
  },
  cell:      { fontSize: 12, color: "#374151" },
  colName:   { flex: 2,   paddingHorizontal: 10 },
  colRole:   { flex: 1,   paddingHorizontal: 10 },
  colPhone:  { flex: 1.5, paddingHorizontal: 10 },
  colEmail:  { flex: 2.5, paddingHorizontal: 10 },
  colStatus: { flex: 1,   paddingHorizontal: 10 },
  colDate:   { flex: 1.5, paddingHorizontal: 10 },
  colLast:   { flex: 1.5, paddingHorizontal: 10 },
  colToggle: { flex: 1.5, alignItems: "center" },
  actions: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 6,
  },
  status: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: "500",
    textAlign: "center",
    alignSelf: "flex-start",
  },
  active:   { backgroundColor: "#D1FAE5", color: "#065F46" },
  inactive: { backgroundColor: "#FEE2E2", color: "#7F1D1D" },
  iconBtn: {
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    justifyContent: "center",
    alignItems: "center",
  },
  iconBtnDelete: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: "#F3F4F6",
  },
})