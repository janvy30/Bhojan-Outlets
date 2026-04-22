import { Picker } from "@react-native-picker/picker"
import { useEffect, useState, useRef } from "react"
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native"

import DateField from "../../inputs/DateField"
import { createUserAPI } from "../../../services/user.service"
import { useAuth } from "../../../context/AuthContext"
import PhoneInput from "../../PhoneInput"
import api from "../../../services/api"

// ─────────────────────────────────────────────────────────────────────────────
// FIX 1: Helper to get today's date in "YYYY-MM-DD" format
// Previously dateJoined was "" so DateField showed blank every time
// ─────────────────────────────────────────────────────────────────────────────
const getTodayDate = () => {
  const today = new Date()
  const yyyy  = today.getFullYear()
  const mm    = String(today.getMonth() + 1).padStart(2, "0")
  const dd    = String(today.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

// ─────────────────────────────────────────────────────────────────────────────
// FIX 2: initialForm moved OUTSIDE so it's stable & reusable for reset
// dateJoined now defaults to today instead of ""
// ─────────────────────────────────────────────────────────────────────────────
const getInitialForm = () => ({
  name:       "",
  role_id:    "",
  phone:      "",
  email:      "",
  username:   "",
  dateJoined: getTodayDate()   // ← pre-fills today's date every time
})

export default function AddUserModal({ visible, onClose, onUserCreated }: any) {

  const { userToken } = useAuth()
  const timeoutRef = useRef<any>(null)

  /* ── Toast ─────────────────────────────────────────────────────────────── */
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type:    "success"
  })

  const showToast = (message: string, type = "success") => {
    setToast({ visible: true, message, type })
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setToast({ visible: false, message: "", type: "success" })
    }, 3000)
  }

  /* ── Form State ─────────────────────────────────────────────────────────── */
  const [form, setForm] = useState(getInitialForm)

  // FIX 3: Reset ALL fields (including date → today) every time modal opens
  // Previously form kept previous user's values because useState runs only once
  useEffect(() => {
    if (visible) {
      setForm(getInitialForm())
    }
  }, [visible])

  const updateField = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  /* ── Roles ──────────────────────────────────────────────────────────────── */
  const [roles, setRoles] = useState<any[]>([])

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await api.get("/roles/plan-roles")
        setRoles((res.data.data || []).filter((r: any) => r.role_name !== "ADMIN"))
      } catch (err) {
        console.log("Failed to fetch roles", err)
      }
    }
    fetchRoles()
  }, [])

  /* ── Create User ────────────────────────────────────────────────────────── */
  const handleAdd = async () => {
    try {
      if (
        !form.name     ||
        !form.role_id  ||
        !form.phone    ||
        !form.email    ||
        !form.username ||
        !form.dateJoined
      ) {
        showToast("All fields are mandatory", "error")
        return
      }

      const payload = {
        name:           form.name.trim(),
        role_id:        Number(form.role_id),
        phone:          form.phone,
        email:          form.email.trim(),
        username:       form.username.trim(),
        date_of_joining: form.dateJoined
      }

      const res = await createUserAPI(payload, userToken)

      showToast(
        `User created. Temp password: ${res.temporary_password}`,
        "success"
      )

      // FIX 4: Reset form to fresh state (with today's date) then close
      // Also call onUserCreated so the parent table refreshes
      setTimeout(() => {
        setForm(getInitialForm())
        onUserCreated?.()   // ← triggers refresh in parent
        onClose()
      }, 1500)

    } catch (err: any) {
      if (err.message === "SESSION_EXPIRED") {
        showToast("Session expired. Please login again", "error")
        return
      }
      showToast(err.message || "Something went wrong", "error")
    }
  }

  /* ── UI ─────────────────────────────────────────────────────────────────── */
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>

          {/* HEADER */}
          <View style={styles.header}>
            <Text style={styles.title}>Add New User</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>

          {/* ROW 1 — Name & Role */}
          <View style={styles.row}>

            <View style={styles.field}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter full name"
                value={form.name}
                onChangeText={(v) => updateField("name", v)}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Role *</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={form.role_id}
                  onValueChange={(v) => updateField("role_id", v)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select role" value="" />
                  {roles.map((role: any) => (
                    <Picker.Item
                      key={role.role_id}
                      label={role.role_name}
                      value={role.role_id}
                    />
                  ))}
                </Picker>
              </View>
            </View>

          </View>

          {/* ROW 2 — Phone & Email */}
          <View style={styles.row}>

            <View style={styles.field}>
              <PhoneInput
                label="Phone Number"
                required
                value={form.phone}
                onChange={(v: string) => updateField("phone", v)}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email Address *</Text>
              <TextInput
                style={styles.input}
                placeholder="user@company.com"
                value={form.email}
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(v) => updateField("email", v)}
              />
            </View>

          </View>

          {/* ROW 3 — Username & Date of Joining */}
          <View style={styles.row}>

            <View style={styles.field}>
              <Text style={styles.label}>Username *</Text>
              <TextInput
                style={styles.input}
                placeholder="username"
                value={form.username}
                autoCapitalize="none"
                onChangeText={(v) => updateField("username", v)}
              />
            </View>

            <View style={styles.field}>
              {/* FIX 5: value={form.dateJoined} now always has today's date
                  so DateField renders the correct pre-filled date on open   */}
              <DateField
                label="Date of Joining"
                required
                value={form.dateJoined}
                onChange={(v: string) => updateField("dateJoined", v)}
              />
            </View>

          </View>

          {/* PASSWORD (read-only) */}
          <View style={styles.fieldFull}>
            <Text style={styles.label}>Initial Password *</Text>
            <TextInput
              style={[styles.input, styles.readOnly]}
              value="Welcome@123"
              editable={false}
            />
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancel} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.add} onPress={handleAdd}>
              <Text style={styles.addText}>Add User</Text>
            </TouchableOpacity>
          </View>

        </View>

        {/* TOAST */}
        {toast.visible && (
          <View style={[
            styles.toast,
            toast.type === "success" ? styles.toastSuccess : styles.toastError
          ]}>
            <Text style={styles.toastText}>{toast.message}</Text>
          </View>
        )}

      </View>
    </Modal>
  )
}

/* ── Styles ─────────────────────────────────────────────────────────────────── */
const styles = StyleSheet.create({

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center"
  },

  modal: {
    width: 520,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    elevation: 10
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827"
  },

  close: {
    fontSize: 24,
    fontWeight: "400",
    color: "#6B7280",
    lineHeight: 24
  },

  row: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16
  },

  field: {
    flex: 1
  },

  fieldFull: {
    marginBottom: 16
  },

  label: {
    fontSize: 13,
    marginBottom: 6,
    fontWeight: "500",
    color: "#374151"
  },

  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    backgroundColor: "#F9FAFB",
    color: "#111827",
    fontSize: 14
  },

  readOnly: {
    backgroundColor: "#F3F4F6",
    color: "#9CA3AF"
  },

  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    height: 42,
    justifyContent: "center",
    backgroundColor: "#F9FAFB"
  },

  picker: {
    height: 42
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 10
  },

  cancel: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },

  cancelText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500"
  },

  add: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8
  },

  addText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14
  },

  toast: {
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    elevation: 15,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    zIndex: 999
  },

  toastText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 14
  },

  toastSuccess: {
    backgroundColor: "#16A34A"
  },

  toastError: {
    backgroundColor: "#DC2626"
  }

})