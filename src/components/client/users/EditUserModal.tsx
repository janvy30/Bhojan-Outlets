import { Picker } from "@react-native-picker/picker"
import { useEffect, useState, useRef } from "react"
import {
  Modal,
  ScrollView,
  StyleSheet,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
} from "react-native"

import PhoneInput from "../../PhoneInput"
import DateField from "../../inputs/DateField"
import api from "../../../services/api"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

// Shared inline style for web <select> — no border, no focus ring
const webSelectBase: any = {
  width: "100%",
  height: "100%",
  border: "none",
  outline: "none",
  boxShadow: "none",
  backgroundColor: "transparent",
  cursor: "pointer",
  paddingLeft: 10,
  paddingRight: 10,
  color: "#111827",
  appearance: "auto",
}

const hasLetter = (value: string) => /[A-Za-z]/.test(value)

// ─────────────────────────────────────────────────────────────────────────────
// Helper — format a stored ISO date for display (date only "DD/MM/YYYY")
// ─────────────────────────────────────────────────────────────────────────────
const formatStoredDate = (iso: string | null | undefined): string => {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB")
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper — convert ISO/datetime to YYYY-MM-DD for DateField value
// ─────────────────────────────────────────────────────────────────────────────
const toDateString = (iso: string | null | undefined): string => {
  if (!iso) return ""
  return iso.split("T")[0]
}

const getTodayDate = () => {
  const today = new Date()
  const yyyy  = today.getFullYear()
  const mm    = String(today.getMonth() + 1).padStart(2, "0")
  const dd    = String(today.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

const formatRole = (role: string) => {
  if (!role) return ""
  return role
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

export default function EditUserModal({
  visible,
  user,
  onClose,
  onSave
}: any) {

  const { isSmallPhone, isMobile, isPhone } = useBreakpoint()
  const [form, setForm] = useState<any>({})
  const [fieldErrors, setFieldErrors] = useState<any>({
    name: "",
    username: "",
  })

  const validateField = (key: string, value: string) => {
    let error = ""

    if (!value.trim()) {
      error = "This field is required"
    } else if ((key === "name" || key === "username") && !hasLetter(value)) {
      error =
        key === "name"
          ? "Name must contain at least one letter"
          : "Username must contain at least one letter"
    }

    setFieldErrors((prev: any) => ({
      ...prev,
      [key]: error,
    }))
  }

  const [roles, setRoles] = useState<any[]>([])

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success"
  })

  const timeoutRef = useRef<any>(null)

  const showToast = (message: string, type = "success") => {
    setToast({ visible: true, message, type })

    if (timeoutRef.current) clearTimeout(timeoutRef.current)

    timeoutRef.current = setTimeout(() => {
      setToast({ visible: false, message: "", type: "success" })
    }, 3000)
  }

  // ── Tracks whether admin wants to update the validity window ─────────────
  const [updateExpiry, setUpdateExpiry] = useState(false)
  const [newValidFrom, setNewValidFrom] = useState(getTodayDate())
  const [newValidTo,   setNewValidTo]   = useState(getTodayDate())

  // ── Fetch roles from API ──────────────────────────────────────────────────
 useEffect(() => {
  const fetchRoles = async () => {
    try {
      const res = await api.get("/roles/plan-roles")

      if (res.data?.success && Array.isArray(res.data.data)) {
        setRoles(res.data.data)
      } else {
        console.warn("[EditUserModal] Invalid roles response:", res.data)
        setRoles([])
      }
    } catch (err) {
      console.log("[EditUserModal] Failed to fetch roles", err)
      setRoles([])
    }
  }

  fetchRoles()
}, [])

  // ── Populate form when user changes ──────────────────────────────────────
  useEffect(() => {
    if (user) {
      setForm({
        name:             user.name             || "",
        email:            user.email            || "",
        phone:            user.phone            || "",
        username:         user.username         || "",
        role_id:          user.role_id          || "",
        // Guest fields (read from existing user)
        is_guest:         user.is_guest         || false,
        guest_role_label: user.guest_role_label || "",
        guest_start_at:   user.guest_start_at   || null,
        guest_end_at:     user.guest_end_at     || null,
      })
      // Reset the "update expiry" form whenever user changes
      setUpdateExpiry(false)
      setNewValidFrom(getTodayDate())
      setNewValidTo(getTodayDate())
    }
  }, [user])

  if (!user) return null

  const updateField = (key: string, value: any) => {
    setForm((prev: any) => ({ ...prev, [key]: value }))
  }

  const isGuestUser = form.is_guest === true

  const hasGuestHistory =
  !!form.guest_start_at && !!form.guest_end_at

  // ✅ Ensure current role is always visible even if not in plan
const safeRoles = roles.some(r => r.role_id === form.role_id)
  ? roles
  : [
      ...roles,
      {
        role_id: form.role_id,
        role_name: user.role || "Current Role"
      }
    ]

  const handleSave = () => {

    // Required checks
    if (!form.name?.trim()) {
      showToast("Name is required", "error")
      return
    }

    if (!form.role_id) {
      showToast("Please select a role", "error")
      return
    }

    if (!form.email?.trim()) {
      showToast("Email is required", "error")
      return
    }

    if (!form.username?.trim()) {
      showToast("Username is required", "error")
      return
    }

    // Alpha rule (CRITICAL)
    if (!hasLetter(form.name)) {
      showToast("Name must contain at least one letter", "error")
      return
    }

    if (!hasLetter(form.username)) {
      showToast("Username must contain at least one letter", "error")
      return
    }

    // Guest validity checks
    if (isGuestUser && updateExpiry) {
      if (!newValidFrom) {
        alert("Please select a Valid From date")
        return
      }
      if (!newValidTo) {
        alert("Please select a Valid To date")
        return
      }
      if (new Date(newValidTo) < new Date(newValidFrom)) {
        alert("Valid To date must be after Valid From date")
        return
      }
    }

    const payload: any = {
      name:     form.name.trim(),
      email:    form.email.trim(),
      phone:    form.phone,
      username: form.username.trim(),
      role_id:  Number(form.role_id),
    }

    // Include updated guest fields
    if (isGuestUser) {
      payload.guest_role_label = form.guest_role_label?.trim() || ""

      if (updateExpiry && newValidFrom && newValidTo) {
        // New validity window from selected dates
        const startISO = new Date(newValidFrom).toISOString()
        const endDate  = new Date(newValidTo)
        endDate.setHours(23, 59, 59, 999)
        const endISO   = endDate.toISOString()

        payload.guest_start_at = startISO
        payload.guest_end_at   = endISO
        // Keep backend-compatible duration field
        const diffMs   = endDate.getTime() - new Date(newValidFrom).getTime()
        const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
        payload.guest_duration = diffDays
        payload.guest_unit     = "days"
        // Re-activate user if they were deactivated due to expiry
        payload.is_active      = true
      } else {
        // Keep existing dates unchanged
        payload.guest_start_at = form.guest_start_at
        payload.guest_end_at   = form.guest_end_at
      }
    }

    onSave(payload)
  }

  // ── Responsive tokens ────────────────────────────────────────────────────
  const screenW     = Dimensions.get("window").width
  const isVerySmall = screenW < 360
  const labelSize   = isVerySmall ? 11 : isSmallPhone ? 12 : 13
  const inputH      = isVerySmall ? 40 : isSmallPhone ? 42 : 48
  const inputPadH   = isSmallPhone ? 10 : 12
  const titleSize   = isVerySmall ? 15 : isSmallPhone ? 16 : 20
  const padding     = isSmallPhone ? 16 : 22
  const useOneCol   = isSmallPhone || isMobile || isPhone
  const modalWidth  = isSmallPhone ? "98%" : isMobile || isPhone ? "94%" : "88%"
  const maxWidth    = isSmallPhone ? 390 : isMobile || isPhone ? 460 : 500

  // Check if current guest access is expired
  const isExpired = isGuestUser &&
    form.guest_end_at &&
    new Date(form.guest_end_at) < new Date()

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.modal,
            {
              width: modalWidth as any,
              maxWidth,
              padding,
              maxHeight: isSmallPhone ? "96%" : "90%",
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 6 }}
          >
            {/* ── Header ── */}
            <View style={styles.header}>
              <Text style={[styles.title, { fontSize: titleSize }]}>
                {isGuestUser ? "Edit Guest User" : "Edit User"}
              </Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                style={styles.closeBtn}
              >
                <Text style={styles.closeIcon}>×</Text>
              </TouchableOpacity>
            </View>

            {/* ── GUEST INFO BANNER ─────────────────────────────────────── */}
            {isGuestUser && hasGuestHistory && (
              <View style={styles.guestBanner}>
                <Text style={[styles.guestBannerTitle, { fontSize: labelSize }]}>
                  Guest / Temporary Access
                </Text>

                <View style={[styles.bannerRow, useOneCol && styles.bannerRowColumn]}>
                  <View style={styles.bannerItem}>
                    <Text style={[styles.label, { fontSize: labelSize }]}>
                      Valid From
                    </Text>
                    <View style={[styles.input, styles.bannerValueBox, { paddingHorizontal: inputPadH }]}>
                      <Text style={[styles.bannerValueText, { fontSize: labelSize }]}>
                        {formatStoredDate(form.guest_start_at)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.bannerItem}>
                    <Text style={[styles.label, { fontSize: labelSize }]}>
                      Valid To
                    </Text>
                    <View
                      style={[
                        styles.input,
                        styles.bannerValueBox,
                        { paddingHorizontal: inputPadH },
                        isExpired && styles.expiredBox,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bannerValueText,
                          { fontSize: labelSize },
                          isExpired && styles.expiredText,
                        ]}
                      >
                        {formatStoredDate(form.guest_end_at)}
                        {isExpired ? "  ⚠️ EXPIRED" : ""}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* ── GUEST ROLE LABEL (editable) ──────────────────────────── */}
            {isGuestUser && (
              <View style={{ marginBottom: 14 }}>
                <Text style={[styles.label, { fontSize: labelSize }]}>Guest Role Name *</Text>
                <TextInput
                  style={[styles.input, { height: inputH, paddingHorizontal: inputPadH, fontSize: labelSize }]}
                  value={form.guest_role_label}
                  placeholder="e.g. Auditor, Inspector, Trainer"
                  placeholderTextColor="#9CA3AF"
                  onChangeText={v => updateField("guest_role_label", v)}
                />
              </View>
            )}

            {/* ── Full Name ── */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Full Name *</Text>
            <TextInput
              style={[
                styles.input,
                fieldErrors.name ? { borderColor: "#DC2626" } : null,
                { height: inputH, paddingHorizontal: inputPadH, fontSize: labelSize }
              ]}
              value={form.name}
              placeholder="Enter full name"
              placeholderTextColor="#9CA3AF"

              onChangeText={(v) => {
                const filtered = v.replace(/[^a-zA-Z0-9 ]/g, "")
                updateField("name", filtered)

                if (fieldErrors.name) {
                  setFieldErrors((prev: any) => ({ ...prev, name: "" }))
                }
              }}

              onBlur={() => validateField("name", form.name)}
            />

            {fieldErrors.name ? (
              <Text style={[styles.label, { color: "#DC2626", marginBottom: 10 }]}>
                {fieldErrors.name}
              </Text>
            ) : null}

            {/* ── Role ── */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Role *</Text>
            <View style={[styles.pickerWrapper, { height: inputH, marginBottom: 14 }]}>
              {Platform.OS === "web" ? (
                <select
                  value={form.role_id}
                  onChange={(e) => {
                    const value = Number(e.target.value)
                    const selectedRole = roles.find((r: any) => r.role_id === value)

                    updateField("role_id", value)

                    updateField(
                      "is_guest",
                      selectedRole?.role_name?.toLowerCase() === "guest"
                    )
                  }}
                  style={{ ...webSelectBase, fontSize: labelSize }}
                >
                  <option value="">Select role</option>
                  {safeRoles.map((role: any) => (
                    <option key={role.role_id} value={role.role_id}>
                      {formatRole(role.role_name)}
                    </option>
                  ))}
                </select>
              ) : (
                <Picker
                  selectedValue={form.role_id}
                  onValueChange={(v) => {
                      const selectedRole = roles.find((r: any) => r.role_id === v)

                      updateField("role_id", v)

                      // 👇 IMPORTANT: update is_guest dynamically
                      updateField(
                        "is_guest",
                        selectedRole?.role_name?.toLowerCase() === "guest"
                      )
                    }}
                  style={[styles.picker, { height: inputH }]}
                  dropdownIconColor="#6B7280"
                >
                  <Picker.Item label="Select role" value="" color="#9CA3AF" />
                  {safeRoles.map((role: any) => (
                    <Picker.Item
                      key={role.role_id}
                      label={formatRole(role.role_name)}
                      value={role.role_id}
                      color="#111827"
                    />
                  ))}
                </Picker>
              )}
            </View>

            {/* ── Phone ── */}
            <View style={{ marginBottom: 14 }}>
              <PhoneInput
                label="Phone Number *"
                value={form.phone}
                onChange={(val: string) => updateField("phone", val)}
                required
              />
            </View>

            {/* ── Email ── */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Email *</Text>
            <TextInput
              style={[styles.input, { height: inputH, paddingHorizontal: inputPadH, fontSize: labelSize, marginBottom: 14 }]}
              value={form.email}
              onChangeText={(v) => updateField("email", v)}
              placeholder="user@company.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {/* ── Username (editable) ── */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Username *</Text>
            <TextInput
              style={[
                styles.input,
                fieldErrors.username ? { borderColor: "#DC2626" } : null,
                {
                  height: inputH,
                  paddingHorizontal: inputPadH,
                  fontSize: labelSize,
                },
              ]}
              value={form.username}
              placeholder="Enter username"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"

              onChangeText={(v) => {
                const filtered = v.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()
                updateField("username", filtered)

                if (fieldErrors.username) {
                  setFieldErrors((prev: any) => ({ ...prev, username: "" }))
                }
              }}

              onBlur={() => validateField("username", form.username)}
            />

            {fieldErrors.username ? (
              <Text style={[styles.label, { color: "#DC2626", marginBottom: 10 }]}>
                {fieldErrors.username}
              </Text>
            ) : null}

            {/* ── UPDATE VALIDITY WINDOW (guest only) ──────────────────── */}
            {isGuestUser && (
              <View style={styles.expirySection}>
                <TouchableOpacity
                  style={styles.toggleExpiryBtn}
                  onPress={() => {
                    setUpdateExpiry(prev => !prev)
                    setNewValidFrom(getTodayDate())
                    setNewValidTo(getTodayDate())
                  }}
                >
                  <Text style={[styles.toggleExpiryText, { fontSize: labelSize }]}>
                    {updateExpiry
                      ? "✕  Cancel validity update"
                      : "📅  Update access validity"}
                  </Text>
                </TouchableOpacity>

                {updateExpiry && (
                  <View style={styles.expiryForm}>
                    <View style={[styles.dateRow, useOneCol && styles.rowColumn]}>
                      <View style={styles.field}>
                        <DateField
                          label="Valid From"
                          required
                          value={newValidFrom}
                          onChange={(v: string) => setNewValidFrom(v)}
                        />
                      </View>
                      <View style={styles.field}>
                        <DateField
                          label="Valid To"
                          required
                          value={newValidTo}
                          onChange={(v: string) => setNewValidTo(v)}
                        />
                      </View>
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* ── Actions ── */}
            <View style={[styles.actions, useOneCol && styles.actionsCol]}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  useOneCol && styles.btnBlock,
                  { paddingVertical: isSmallPhone ? 11 : 12, paddingHorizontal: isSmallPhone ? 16 : 22 },
                ]}
                onPress={onClose}
              >
                <Text style={[styles.cancelText, { fontSize: labelSize }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  useOneCol && styles.btnBlock,
                  { paddingVertical: isSmallPhone ? 11 : 12, paddingHorizontal: isSmallPhone ? 16 : 22 },
                ]}
                onPress={handleSave}
              >
                <Text style={[styles.saveText, { fontSize: labelSize }]}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 14,
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  title: { fontWeight: "700", color: "#111827", flex: 1, marginRight: 8 },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  closeIcon: { fontSize: 18, color: "#6B7280", lineHeight: 20 },
  label: { color: "#374151", marginBottom: 5, fontWeight: "500" },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    backgroundColor: "#F9FAFB",
    color: "#111827",
  },
  readOnly: { backgroundColor: "#F3F4F6", color: "#9CA3AF" },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    backgroundColor: "#F9FAFB",
    justifyContent: "center",
    overflow: "hidden",
  },
  picker: { width: "100%", color: "#111827" },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
    gap: 10,
  },
  actionsCol: {
    flexDirection: "column-reverse",
    gap: 10,
  },
  btnBlock: { width: "100%", alignItems: "center" },
  cancelBtn: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#fff",
  },
  cancelText: { color: "#374151", fontWeight: "600", textAlign: "center" },
  saveBtn: { borderRadius: 8, backgroundColor: "#2563EB" },
  saveText: { color: "#fff", fontWeight: "700", textAlign: "center" },

  // ── Guest banner — uniform with form style ────────────────────────────────
  guestBanner: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    padding: 14,
    marginBottom: 14,
  },

  guestBannerTitle: {
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },

  bannerRow: {
    flexDirection: "row",
    gap: 14,
  },

  bannerRowColumn: {
    flexDirection: "column",
    gap: 10,
  },

  bannerItem: {
    flex: 1,
  },

  bannerValueBox: {
    justifyContent: "center",
    minHeight: 42,
  },

  bannerValueText: {
    color: "#374151",
    fontWeight: "500",
  },

  expiredBox: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },

  expiredText: {
    color: "#DC2626",
    fontWeight: "700",
  },

  // ── Expiry section ────────────────────────────────────────────────────────
  expirySection: {
    marginBottom: 14,
  },

  toggleExpiryBtn: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: "flex-start",
  },

  toggleExpiryText: {
    color: "#1D4ED8",
    fontWeight: "600",
  },

  expiryForm: {
    marginTop: 12,
  },

  dateRow: {
    flexDirection: "row",
    gap: 14,
  },

  field: {
    flex: 1,
  },
})