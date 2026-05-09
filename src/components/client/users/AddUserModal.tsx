import { Picker } from "@react-native-picker/picker"
import { useEffect, useState, useRef } from "react"
import {
  Modal,
  StyleSheet,
  Text,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Dimensions
} from "react-native"

import DateField from "../../inputs/DateField"
import { createUserAPI } from "../../../services/user.service"
import { useAuth } from "../../../context/AuthContext"
import PhoneInput from "../../PhoneInput"
import api from "../../../services/api"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import { DuplicateFieldError } from "../../../services/user.service"

// ── Inject global CSS once — removes focus ring from every <select> on web
if (Platform.OS === "web" && typeof document !== "undefined") {
  const STYLE_ID = "__no_select_outline__"
  if (!document.getElementById(STYLE_ID)) {
    const s = document.createElement("style")
    s.id = STYLE_ID
    s.textContent = `
      select { outline: none !important; box-shadow: none !important; }
      select:focus { outline: none !important; box-shadow: none !important; }
    `
    document.head.appendChild(s)
  }
}

const formatRole = (role: string) => {
  if (!role) return ""
  return role
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

const GUEST_ROLE_NAME = "GUEST"

const getTodayDate = () => {
  const today = new Date()
  const yyyy  = today.getFullYear()
  const mm    = String(today.getMonth() + 1).padStart(2, "0")
  const dd    = String(today.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

const getInitialForm = () => ({
  name:           "",
  role_id:        "",
  phone:          "",
  email:          "",
  username:       "",
  dateJoined:     getTodayDate(),
  // Guest-specific fields — only used when role = GUEST
  guestRoleLabel: "",
  guestValidFrom: getTodayDate(),
  guestValidTo:   getTodayDate(),
})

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

  const digits = phone.replace(country.dial, "")

  return digits.length === country.maxLength
}


export default function AddUserModal({ visible, onClose, onUserCreated }: any) {

  const { isSmallPhone, isMobile, isPhone } = useBreakpoint()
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
  const [fieldErrors, setFieldErrors] = useState<any>({
    
    name: "",
    username: "",
    email: "",
  })
const [selectedCountry, setSelectedCountry] = useState<any>({
  dial: "+91",
  minLength: 10,
  maxLength: 10,
})
  // MUST BE INSIDE COMPONENT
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

  setFieldErrors((prev: any) => ({
    ...prev,
    [key]: error,
  }))
}

  // Reset ALL fields every time modal opens
 useEffect(() => {
  if (visible) {
    setForm(getInitialForm())

    setSelectedCountry({
      dial: "+91",
      minLength: 10,
      maxLength: 10,
    })
  }
}, [visible])

  const updateField = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  /* ── Roles ──────────────────────────────────────────────────────────────── */
  const [roles, setRoles] = useState<any[]>([])
  const [rolesLoading, setRolesLoading] = useState(false)
  const [rolesError, setRolesError]   = useState<string | null>(null)

  const selectedRole = roles.find(r => String(r.role_id) === String(form.role_id))
  const isGuestRole  = selectedRole?.role_name === GUEST_ROLE_NAME

  /* ── Fetch plan roles ───────────────────────────────────────────────────── */
  useEffect(() => {
    const fetchRoles = async () => {
      setRolesLoading(true)
      setRolesError(null)
      try {
        const res = await api.get("/roles/plan-roles")

        if (res.data?.success && Array.isArray(res.data.data)) {
          setRoles(res.data.data)

          if (res.data.data.length === 0) {
            setRolesError(
              res.data.message ||
              "No roles available for your plan. Contact your administrator."
            )
          }
        } else {
          console.warn("[AddUserModal] Unexpected roles response:", res.data)
          setRoles([])
          setRolesError("Could not load roles. Please try again.")
        }
      } catch (err: any) {
        console.error("[AddUserModal] Failed to fetch plan roles:", err)
        setRoles([])
        setRolesError("Failed to load roles. Please close and retry.")
      } finally {
        setRolesLoading(false)
      }
    }

    void fetchRoles()
  }, [visible])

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

      // Email validation
if (!isValidEmail(form.email.trim())) {
  showToast("Enter valid email address", "error")
  return
}

// Phone validation
if (!validatePhoneByCountry(form.phone, selectedCountry)) {
  showToast("Enter valid phone number", "error")
  return
}

      // Name must not be only numbers
      if (!isValidName(form.name)) {
        showToast("Name must contain at least one letter", "error")
        return
      }

      // Username must not be only numbers
      if (!isValidUsername(form.username)) {
        showToast("Username must contain at least one letter", "error")
        return
      }

      // Extra guard: selected role_id must be in the plan-allowed list
      const isRoleAllowed = roles.some(
        (r) => String(r.role_id) === String(form.role_id)
      )
      if (!isRoleAllowed) {
        showToast("Selected role is not allowed under your current plan", "error")
        return
      }

      // ── Guest-specific validation
      if (isGuestRole) {
        if (!form.guestRoleLabel.trim()) {
          showToast("Please enter a role name for the guest", "error")
          return
        }
        if (!form.guestValidFrom) {
          showToast("Please select a Valid From date", "error")
          return
        }
        if (!form.guestValidTo) {
          showToast("Please select a Valid To date", "error")
          return
        }
        if (new Date(form.guestValidTo) < new Date(form.guestValidFrom)) {
          showToast("Valid To date must be after Valid From date", "error")
          return
        }
      }

      // ── Build payload
      const payload: any = {
        name:            form.name.trim(),
        role_id:         Number(form.role_id),
        phone:           form.phone,
        email:           form.email.trim(),
        username:        form.username.trim(),
        date_of_joining: form.dateJoined,
      }

      if (isGuestRole) {
        // Convert date strings to ISO datetime strings
        const startISO = new Date(form.guestValidFrom).toISOString()
        // Set end of day for valid-to
        const endDate  = new Date(form.guestValidTo)
        endDate.setHours(23, 59, 59, 999)
        const endISO   = endDate.toISOString()

        payload.is_guest         = true
        payload.guest_role_label = form.guestRoleLabel.trim()
        payload.guest_start_at   = startISO
        payload.guest_end_at     = endISO
        // Keep duration/unit compatible with backend: derive days count
        const diffMs   = endDate.getTime() - new Date(form.guestValidFrom).getTime()
        const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
        payload.guest_duration   = diffDays
        payload.guest_unit       = "days"
      }

      const res = await createUserAPI(payload, userToken)

      const successMsg = isGuestRole
        ? `Guest created. Access valid: ${form.guestValidFrom} → ${form.guestValidTo}. Temp password: ${res.temporary_password}`
        : `User created. Temp password: ${res.temporary_password}`

      showToast(successMsg, "success")

      setTimeout(() => {
        setForm(getInitialForm())
        onUserCreated?.()
        onClose()
      }, 1500)

    } catch (err: any) {
      if (err.message === "SESSION_EXPIRED") {
        showToast("Session expired. Please login again", "error")
        return
      }
      if (err instanceof DuplicateFieldError) {
  showToast(err.message, "error")
  return
}

showToast(err.message || "Something went wrong", "error")
    }
  }

  // ── Responsive tokens ────────────────────────────────────────────────────
  const screenW     = Dimensions.get("window").width
  const isVerySmall = screenW < 360
  const labelSize   = isVerySmall ? 11 : isSmallPhone ? 12 : 13
  const inputHeight = isVerySmall ? 40 : isSmallPhone ? 44 : 50
  const inputPadH   = isSmallPhone ? 10 : 12
  const titleSize   = isVerySmall ? 14 : isSmallPhone ? 15 : 18
  const padding     = isSmallPhone ? 16 : 20
  const useOneCol   = isSmallPhone || isMobile || isPhone
  const modalWidth  = isSmallPhone ? "98%" : isMobile || isPhone ? "94%" : "88%"
  const maxWidth    = isSmallPhone ? 390 : isMobile || isPhone ? 460 : 540

  /* ── UI ─────────────────────────────────────────────────────────────────── */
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
              maxHeight: isSmallPhone ? "96%" : "92%",
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 8 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── Header ── */}
            <View style={styles.header}>
              <Text style={[styles.title, { fontSize: titleSize }]}>Add New User</Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                style={styles.closeBtn}
              >
                <Text style={styles.closeIcon}>×</Text>
              </TouchableOpacity>
            </View>

            {/* ── Row 1: Name & Role ── */}
            <View style={[styles.row, useOneCol && styles.rowColumn]}>
              <View style={styles.field}>
                <Text style={[styles.label, { fontSize: labelSize }]}>
                  Full Name *
                </Text>

                <TextInput
                  style={[
                    styles.input,
                    fieldErrors.name ? { borderColor: "#DC2626" } : null, // 🔴 red border on error
                    { height: inputHeight, paddingHorizontal: inputPadH, fontSize: labelSize }
                  ]}
                  placeholder="Enter full name"
                  placeholderTextColor="#9CA3AF"
                  value={form.name}

                  // Filter input (UX)
                  onChangeText={(v) => {
                    const filtered = v
  .replace(/[^a-zA-Z0-9 ]/g, "")
  .replace(/\s+/g, " ")
  .replace(/^ /, "")
 
                    updateField("name", filtered)

                    // Auto-clear error while typing
                    if (fieldErrors.name) {
                      setFieldErrors((prev: any) => ({ ...prev, name: "" }))
                    }
                  }}

                  // Validate when user leaves field
                  onBlur={() => validateField("name", form.name)}
                />

                {/* Inline error */}
                {fieldErrors.name ? (
                  <Text style={styles.errorText}>{fieldErrors.name}</Text>
                ) : null}
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { fontSize: labelSize }]}>Role *</Text>
                <View style={[styles.pickerWrapper, { height: inputHeight }]}>
                  {Platform.OS === "web" ? (
                    <select
                      value={form.role_id}
                      onChange={(e) => updateField("role_id", Number(e.target.value))}
                      style={{ ...webSelectBase, fontSize: labelSize }}
                    >
                      <option value="">Select role</option>
                      {roles.map((role: any) => (
                        <option key={role.role_id} value={role.role_id}>
                          {formatRole(role.role_name)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Picker
                      selectedValue={form.role_id}
                      onValueChange={(v) => updateField("role_id", v)}
                      style={[styles.picker, { height: inputHeight }]}
                      dropdownIconColor="#6B7280"
                    >
                      <Picker.Item label="Select role" value="" color="#9CA3AF" />
                      {roles.map((role: any) => (
                        <Picker.Item
                          key={role.role_id}
                          label={role.role_name === GUEST_ROLE_NAME ? "Add Other" : role.role_name}
                          value={role.role_id}
                          color="#111827"
                        />
                      ))}
                    </Picker>
                  )}
                </View>
                {rolesError && (
                  <Text style={styles.errorText}>{rolesError}</Text>
                )}
             
            </View>
            </View>


            {/* ── GUEST EXTRA FIELDS — only shown when GUEST role is selected ── */}
            {isGuestRole && (
              <View style={styles.guestBlock}>
                <Text style={[styles.guestBlockTitle, { fontSize: labelSize }]}>
                  Guest / Temporary Access
                </Text>

                {/* Guest Role Label — full width, same style as other inputs */}
                <View style={{ marginBottom: 14 }}>
                  <Text style={[styles.label, { fontSize: labelSize }]}>Role Name *</Text>
                  <TextInput
                    style={[styles.input, { height: inputHeight, paddingHorizontal: inputPadH, fontSize: labelSize }]}
                    placeholder="e.g. Auditor, Inspector, Trainer"
                    placeholderTextColor="#9CA3AF"
                    value={form.guestRoleLabel}
                    onChangeText={v => updateField("guestRoleLabel", v)}
                  />
                </View>

                {/* Valid From & Valid To — side by side (stack on mobile) */}
                <View style={[styles.row, useOneCol && styles.rowColumn, { marginBottom: 0 }]}>
                  <View style={styles.field}>
                    <DateField
                      label="Valid From"
                      required
                      value={form.guestValidFrom}
                      onChange={(v: string) => updateField("guestValidFrom", v)}
                    />
                  </View>
                  <View style={styles.field}>
                    <DateField
                      label="Valid To"
                      required
                      value={form.guestValidTo}
                      onChange={(v: string) => updateField("guestValidTo", v)}
                    />
                  </View>
                </View>
              </View>
            )}
            {/* ── END GUEST FIELDS ── */}

            {/* ── Row 2: Phone & Email ── */}
           {/* ── Row 2: Phone & Email ── */}
<View style={[styles.row, useOneCol && styles.rowColumn]}>

  {/* Phone */}
  <View style={styles.field}>
    <Text style={[styles.label, { fontSize: labelSize }]}>
      Phone Number *
    </Text>

    <PhoneInput
      value={form.phone}
      onChange={(value: string, country: any) => {
        updateField("phone", value)
        setSelectedCountry(country)
      }}
      required
      error={
        form.phone &&
        form.phone.replace(selectedCountry?.dial || "", "").length !==
          selectedCountry?.maxLength
          ? `Enter exactly ${selectedCountry?.maxLength} digits`
          : ""
      }
    />

    <Text style={styles.helperText}>
      Phone number must contain exactly{" "}
      {selectedCountry?.maxLength || 10} digits
    </Text>
  </View>

  {/* Email */}
  <View style={styles.field}>
    <Text style={[styles.label, { fontSize: labelSize }]}>
      Email Address *
    </Text>

    <TextInput
      style={[
        styles.input,
        fieldErrors.email
          ? { borderColor: "#DC2626" }
          : null,
        {
          height: inputHeight,
          paddingHorizontal: inputPadH,
          fontSize: labelSize
        }
      ]}
      placeholder="user@company.com"
      placeholderTextColor="#9CA3AF"
      value={form.email}
      keyboardType="email-address"
      autoCapitalize="none"
      onChangeText={(v) => {
        updateField("email", v.toLowerCase())

        if (fieldErrors.email) {
          setFieldErrors((prev: any) => ({
            ...prev,
            email: "",
          }))
        }
      }}
      onBlur={() => {
        setFieldErrors((prev: any) => ({
          ...prev,
          email: !form.email.trim()
            ? "This field is required"
            : isValidEmail(form.email)
              ? ""
              : "Enter valid email address"
        }))
      }}
    />

    {fieldErrors.email ? (
      <Text style={styles.errorText}>
        {fieldErrors.email}
      </Text>
    ) : null}
  </View>

</View>

            {/* ── Row 3: Username & Date ── */}
            <View style={[styles.row, useOneCol && styles.rowColumn]}>
              <View style={styles.field}>
                <Text style={[styles.label, { fontSize: labelSize }]}>Username *</Text>
                <TextInput
                  style={[
                    styles.input,
                    fieldErrors.username ? { borderColor: "#DC2626" } : null, // 🔴 red border on error
                    { height: inputHeight, paddingHorizontal: inputPadH, fontSize: labelSize }
                  ]}
                  placeholder="username"
                  placeholderTextColor="#9CA3AF"
                  value={form.username}
                  autoCapitalize="none"

                  // Filter + update
                  onChangeText={(v) => {
                    const filtered = v
  .replace(/[^a-zA-Z0-9_ ]/g, "")
  .replace(/\s+/g, " ")
  .replace(/^ /, "")
   .replace(/^[0-9_]+/, "")
                    updateField(
  "username",
  filtered.toLowerCase()
)

                    // Auto-clear error while typing
                    if (fieldErrors.username) {
                      setFieldErrors((prev: any) => ({ ...prev, username: "" }))
                    }
                  }}

                  // Validate on leaving field
                  onBlur={() => validateField("username", form.username)}
                />

                {/* Inline error message */}
                {fieldErrors.username ? (
                  <Text style={styles.errorText}>{fieldErrors.username}</Text>
                ) : null}
              </View>
              <View style={styles.field}>
                <DateField
                  label="Date of Joining"
                  required
                  value={form.dateJoined}
                  onChange={(v: string) => updateField("dateJoined", v)}
                />
              </View>
            </View>

            {/* ── Initial Password ── */}
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.label, { fontSize: labelSize }]}>Initial Password *</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.readOnly,
                  { height: inputHeight, paddingHorizontal: inputPadH, fontSize: labelSize },
                ]}
                value="Welcome@123"
                editable={false}
              />
            </View>

            {/* ── Footer buttons ── */}
            <View style={[styles.footer, useOneCol && styles.footerFull]}>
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
                  styles.addBtn,
                  useOneCol && styles.btnBlock,
                  { paddingVertical: isSmallPhone ? 11 : 12, paddingHorizontal: isSmallPhone ? 16 : 22 },
                ]}
                onPress={handleAdd}
              >
                <Text style={[styles.addText, { fontSize: labelSize }]}>Add User</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* ── Compact alert pill — floats BELOW the modal card ── */}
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
            <Text style={[styles.alertText, { fontSize: isSmallPhone ? 12 : 13 }]} numberOfLines={2}>
              {toast.message}
            </Text>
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
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 14,
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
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
  row: { flexDirection: "row", gap: 14, marginBottom: 14 },
  rowColumn: { flexDirection: "column", gap: 14 },
  field: { flex: 1 },
  label: { marginBottom: 5, fontWeight: "500", color: "#374151" },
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
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
    gap: 10,
  },
  footerFull: {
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
  addBtn: { borderRadius: 8, backgroundColor: "#2563EB" },
  addText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  /* ── Alert pill — floats below the modal card ─────────────────────────── */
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

  errorText: {
    fontSize: 11,
    color: "#DC2626",
    marginTop: 4,
  },

  // ── Guest block styles — uniform with the rest of the form ───────────────
  guestBlock: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    padding: 14,
    marginBottom: 14,
  },
  helperText: {
  fontSize: 11,
  color: "#6B7280",
  marginTop: 6,
  lineHeight: 16,
},

  guestBlockTitle: {
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
})