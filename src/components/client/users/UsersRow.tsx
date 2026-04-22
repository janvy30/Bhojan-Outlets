import { useState } from "react"
import {
  Modal,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from "react-native"
import Svg, { Path, Polyline, Line } from "react-native-svg"

import { useAuth } from "../../../context/AuthContext"
import {
  deleteUserAPI,
  toggleUserStatusAPI,
  updateUserAPI
} from "../../../services/user.service"
import { formatLastActive } from "../../../utils/dateUtils"
import EditUserModal from "./EditUserModal"

const formatDate = (date: string) => {
  if (!date) return "-"
  return new Date(date).toLocaleDateString("en-GB")
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────

function EditIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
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

function TrashIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="3 6 5 6 21 6"
        stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
        stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"
        stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Line x1="10" y1="11" x2="10" y2="17" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
      <Line x1="14" y1="11" x2="14" y2="17" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

// ── Confirm Popup ─────────────────────────────────────────────────────────────

function ConfirmPopup({ visible, type, userName, onConfirm, onCancel }: {
  visible: boolean
  type: "delete" | "toggle-activate" | "toggle-deactivate"
  userName: string
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!visible) return null

  const config = {
    "delete": {
      title: "Delete User", titleColor: "#DC2626", borderColor: "#FCA5A5",
      message: `Are you sure you want to delete "${userName}"?\nThis cannot be undone.`,
      confirmLabel: "Delete", confirmBg: "#DC2626"
    },
    "toggle-activate": {
      title: "Activate User", titleColor: "#16A34A", borderColor: "#86EFAC",
      message: `Activate "${userName}"?\nThey will regain access to the system.`,
      confirmLabel: "Activate", confirmBg: "#16A34A"
    },
    "toggle-deactivate": {
      title: "Deactivate User", titleColor: "#D97706", borderColor: "#FCD34D",
      message: `Deactivate "${userName}"?\nThey will lose access until reactivated.`,
      confirmLabel: "Deactivate", confirmBg: "#D97706"
    }
  }[type]

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={popupStyles.overlay}>
        <View style={[popupStyles.box, { borderTopColor: config.borderColor }]}>
          <Text style={[popupStyles.title, { color: config.titleColor }]}>{config.title}</Text>
          <Text style={popupStyles.message}>{config.message}</Text>
          <View style={popupStyles.actions}>
            <TouchableOpacity style={popupStyles.cancelBtn} onPress={onCancel}>
              <Text style={popupStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[popupStyles.confirmBtn, { backgroundColor: config.confirmBg }]}
              onPress={onConfirm}
            >
              <Text style={popupStyles.confirmText}>{config.confirmLabel}</Text>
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
  const [popup, setPopup] = useState<null | "delete" | "toggle-activate" | "toggle-deactivate">(null)
  const [editModal, setEditModal] = useState(false)

  const handleToggleTap = () =>
    setPopup(user.status === "Active" ? "toggle-deactivate" : "toggle-activate")

  const handleToggleConfirmed = async () => {
    setPopup(null)
    try { await toggleUserStatusAPI(user.id, userToken); refresh() }
    catch (err: any) { alert(err.message) }
  }

  const handleDeleteConfirmed = async () => {
    setPopup(null)
    try { await deleteUserAPI(user.id, userToken); refresh() }
    catch (err: any) { alert(err.message) }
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
            onConfirm={popup === "delete" ? handleDeleteConfirmed : handleToggleConfirmed}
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
          <Text style={styles.cell}>{user.name}</Text>
        </View>

        <View style={styles.colRole}>
          <Text style={styles.cell}>{user.role}</Text>
        </View>

        <View style={styles.colPhone}>
          <Text style={styles.cell}>{user.phone}</Text>
        </View>

        <View style={styles.colEmail}>
          <Text style={styles.cell}>{user.email}</Text>
        </View>

        <View style={styles.colStatus}>
          <Text style={[
            styles.status,
            user.status === "Active" ? styles.active : styles.inactive
          ]}>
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

      </View>

      {popup && (
        <ConfirmPopup
          visible type={popup} userName={user.name}
          onConfirm={popup === "delete" ? handleDeleteConfirmed : handleToggleConfirmed}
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

// ── Popup Styles ──────────────────────────────────────────────────────────────

const popupStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    width: 300,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    borderTopWidth: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  title: { fontSize: 17, fontWeight: "700", marginBottom: 10, textAlign: "center" },
  message: { fontSize: 13, color: "#6B7280", textAlign: "center", lineHeight: 20, marginBottom: 22 },
  actions: { flexDirection: "row", gap: 10 },
  cancelBtn: {
    paddingVertical: 9, paddingHorizontal: 18,
    borderRadius: 8, borderWidth: 1, borderColor: "#E5E7EB", backgroundColor: "#fff",
  },
  cancelText: { fontSize: 13, color: "#374151", fontWeight: "500" },
  confirmBtn: { paddingVertical: 9, paddingHorizontal: 18, borderRadius: 8 },
  confirmText: { fontSize: 13, color: "#fff", fontWeight: "600" },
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
  cell: { fontSize: 13, color: "#374151" },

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
    gap: 8,
    paddingHorizontal: 6,
  },

  status: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, fontSize: 12, fontWeight: "500",
    textAlign: "center", alignSelf: "flex-start",
  },
  active:   { backgroundColor: "#D1FAE5", color: "#065F46" },
  inactive: { backgroundColor: "#FEE2E2", color: "#7F1D1D" },

  iconBtn: {
    width: 34, height: 34, borderRadius: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1, borderColor: "#BFDBFE",
    justifyContent: "center", alignItems: "center",
  },
  iconBtnDelete: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },

  // Card mode actions bar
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