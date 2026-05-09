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

const isValidEmail = (email: string) => {
  const value = email.trim()

  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.com$/i.test(
    value
  )
}

const isValidName = (value: string) =>
  /^(?=.*[A-Za-z])[A-Za-z0-9 ]{2,50}$/.test(
    value.trim()
  )

const isValidUsername = (value: string) =>
  /^(?=.*[A-Za-z])[A-Za-z0-9_ ]{3,25}$/.test(
    value.trim()
  )

const validatePhoneByCountry = (
  phone: string,
  country: any
) => {
  if (!phone || !country) return false

const digits = phone
  .replace(country.dial, "")
  .replace(/\s/g, "")

  return digits.length === country.maxLength
}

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


const getTodayDate = () => {
  const today = new Date()
  const yyyy  = today.getFullYear()
  const mm    = String(today.getMonth() + 1).padStart(2, "0")
  const dd    = String(today.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

// Auto-detect country from a stored phone number (e.g. "+91XXXXXXXXXX")
const detectCountryFromPhone = (phone: string) => {
  if (!phone) return null
  // Common dial codes — extend as needed
  const dialCodes = [
    { dial: "+1",   minLength: 10, maxLength: 10 },
    { dial: "+91",  minLength: 10, maxLength: 10 },
    { dial: "+44",  minLength: 10, maxLength: 10 },
    { dial: "+61",  minLength: 9,  maxLength: 9  },
    { dial: "+971", minLength: 9,  maxLength: 9  },
    { dial: "+65",  minLength: 8,  maxLength: 8  },
    { dial: "+60",  minLength: 9,  maxLength: 9  },
    { dial: "+62",  minLength: 9,  maxLength: 12 },
    { dial: "+92",  minLength: 10, maxLength: 10 },
    { dial: "+880", minLength: 10, maxLength: 10 },
  ]
  // Sort by longest dial code first to avoid "+1" matching "+1XXX"
  const sorted = [...dialCodes].sort((a, b) => b.dial.length - a.dial.length)
  return sorted.find(c => phone.startsWith(c.dial)) ?? null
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
  email: "",
})
const [selectedCountry, setSelectedCountry] = useState<any>(null)
  const validateField = (key: string, value: string) => {
  let error = ""

  if (!value.trim()) {
    error = "This field is required"
  }

  else if (
    key === "name" &&
    !isValidName(value)
  ) {
    error =
      "Name must contain letters and be valid"
  }

  else if (
    key === "username" &&
    !isValidUsername(value)
  ) {
    error =
      "Username must contain letters and be valid"
  }

  else if (
    key === "email" &&
    !isValidEmail(value)
  ) {
    error = "Enter valid email address"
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

  useEffect(() => {
  return () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
  }
}, [])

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
      is_guest:         user.is_guest         || false,
      guest_role_label: user.guest_role_label || "",
      guest_start_at:   user.guest_start_at   || null,
      guest_end_at:     user.guest_end_at     || null,
    })
    // ← Auto-detect country from existing phone so no manual selection needed
    if (user.phone) {
      const detected = detectCountryFromPhone(user.phone)
      if (detected) setSelectedCountry(detected)
    }
    setUpdateExpiry(false)
    setNewValidFrom(getTodayDate())
    setNewValidTo(getTodayDate())
  }
}, [user])

if (!user) return null

const updateField = (key: string, value: any) => {
  setForm((prev: any) => ({
    ...prev,
    [key]: value
  }))
}

const isGuestUser = form.is_guest === true

const hasGuestHistory =
  !!form.guest_start_at &&
  !!form.guest_end_at

// Ensure current role always visible
const safeRoles = roles.some(
  (r) => r.role_id === form.role_id
)
  ? roles
  : [
      ...roles,
      {
        role_id: form.role_id,
        role_name: user.role || "Current Role"
      }
    ]

const handleSave = async () => {

  // Name validation
  if (!form.name?.trim()) {
    showToast("Name is required", "error")
    return
  }

  if (!isValidName(form.name)) {
    showToast(
      "Name must contain letters and be valid",
      "error"
    )
    return
  }

  // Role validation
  if (!form.role_id) {
    showToast("Please select a role", "error")
    return
  }

  // Email validation
  if (!form.email?.trim()) {
    showToast("Email is required", "error")
    return
  }

  if (!isValidEmail(form.email.trim())) {
    showToast(
      "Enter valid email address",
      "error"
    )
    return
  }

  // Phone validation
  if (!selectedCountry) {
    showToast("Please select a country code", "error")
    return
  }

  if (
    !validatePhoneByCountry(
      form.phone,
      selectedCountry
    )
  ) {
    showToast(
      `Phone number must contain exactly ${selectedCountry.maxLength} digits`,
      "error"
    )
    return
  }

  // Username validation
  if (!form.username?.trim()) {
    showToast("Username is required", "error")
    return
  }

  if (!isValidUsername(form.username)) {
    showToast(
      "Username must contain letters and be valid",
      "error"
    )
    return
  }

  // Guest validity validation
  if (isGuestUser && updateExpiry) {

    if (!newValidFrom) {
      showToast("Please select a Valid From date", "error")
      return
    }

    if (!newValidTo) {
      showToast("Please select a Valid To date", "error")
      return
    }

    if (
      new Date(newValidTo) <
      new Date(newValidFrom)
    ) {
      showToast(
  "Valid To date must be after Valid From date",
  "error"
)
      return
    }
  }


    const payload: any = {
      name:     form.name.trim(),
email: form.email.trim().toLowerCase(),
      phone:    form.phone,
      username: form.username.trim().toLowerCase(),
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

   try {

  await onSave(payload)

  showToast(
    "User updated successfully",
    "success"
  )

  setTimeout(() => {
    onClose()
  }, 1200)

} catch (error: any) {

  const message =
    error?.response?.data?.message ||
    error?.message ||
    ""

  // Username duplicate
  if (
    message.toLowerCase().includes("username")
  ) {
    showToast(
      "Username already taken",
      "error"
    )
    return
  }

  // Email duplicate
  if (
    message.toLowerCase().includes("email")
  ) {
    showToast(
      "Email already taken",
      "error"
    )
    return
  }

  // Phone duplicate
  if (
    message.toLowerCase().includes("phone")
  ) {
    showToast(
      "Phone number already taken",
      "error"
    )
    return
  }

  // Fallback
  showToast(
    message || "Failed to update user",
    "error"
  )
}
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
                const filtered = v
  .replace(/[^a-zA-Z0-9 ]/g, "")
  .replace(/\s+/g, " ")
  .replace(/^ /, "")
.replace(/ $/, "")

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
    onChange={(value: string, country: any) => {
      updateField("phone", value)
      setSelectedCountry(country)
    }}
    required
  error={
  selectedCountry &&
  form.phone &&
  form.phone.startsWith(selectedCountry.dial) &&
  form.phone.replace(selectedCountry.dial, "").replace(/\s/g, "").length > 0 &&
  form.phone.replace(selectedCountry.dial, "").replace(/\s/g, "").length !==
    selectedCountry.maxLength
      ? `Enter exactly ${selectedCountry.maxLength} digits`
      : ""
}
  />

  <Text style={styles.helperText}>
    Phone number must contain exactly{" "}
    {selectedCountry?.maxLength ?? "—"} digits
  </Text>
</View>

            {/* ── Email ── */}
           <Text style={[styles.label, { fontSize: labelSize }]}>
  Email *
</Text>

<TextInput
  style={[
    styles.input,
    fieldErrors.email
      ? { borderColor: "#DC2626" }
      : null,
    {
      height: inputH,
      paddingHorizontal: inputPadH,
      fontSize: labelSize,
      marginBottom: 14
    }
  ]}
  value={form.email}
  onChangeText={(v) => {
    updateField(
  "email",
  v.toLowerCase().replace(/\s/g, "")
)

    if (fieldErrors.email) {
      setFieldErrors((prev: any) => ({
        ...prev,
        email: "",
      }))
    }
  }}
  onBlur={() => validateField("email", form.email)}
  placeholder="user@company.com"
  placeholderTextColor="#9CA3AF"
  keyboardType="email-address"
  autoCapitalize="none"
/>

{fieldErrors.email ? (
  <Text
    style={[
      styles.label,
      { color: "#DC2626", marginBottom: 10 }
    ]}
  >
    {fieldErrors.email}
  </Text>
) : null}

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
                const filtered = v
  .replace(/[^a-zA-Z0-9_ ]/g, "")
  .replace(/\s+/g, " ")
.replace(/^ /, "")
.replace(/ $/, "")
.replace(/^[0-9_]+/, "")
.toLowerCase()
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

        {/* ── Alert pill — floats BELOW the modal card (matches AddUserModal) ── */}
        {toast.visible && (
          <View
            style={[
              styles.alertPill,
              toast.type === "success" ? styles.alertSuccess : styles.alertError,
            ]}
          >
            <Text style={styles.alertIcon}>
              {toast.type === "success" ? "✓" : "⚠"}
            </Text>
            <Text
              style={[styles.alertText, { fontSize: isSmallPhone ? 12 : 13 }]}
              numberOfLines={2}
            >
              {toast.message}
            </Text>
          </View>
        )}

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

  helperText: {
  fontSize: 11,
  color: "#6B7280",
  marginTop: 6,
  marginBottom: 10,
  lineHeight: 16,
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

  rowColumn: {
    flexDirection: "column",
    gap: 14,
  },

  // ── Alert pill — matches AddUserModal exactly ─────────────────────────────
  alertPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    marginTop: 10,
    maxWidth: 480,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 8,
  },
  alertSuccess: { backgroundColor: "#16A34A" },
  alertError:   { backgroundColor: "#DC2626" },
  alertIcon: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  alertText: {
    color: "#fff",
    fontWeight: "600",
    flexShrink: 1,
  },
})