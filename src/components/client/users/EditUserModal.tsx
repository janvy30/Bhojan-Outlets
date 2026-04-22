import { Picker } from "@react-native-picker/picker"
import { useEffect, useState } from "react"
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native"
 
import PhoneInput from "../../PhoneInput"
import api from "../../../services/api"
 
export default function EditUserModal({
  visible,
  user,
  onClose,
  onSave
}: any) {
 
  const [form, setForm] = useState<any>({})
  const [roles, setRoles] = useState<any[]>([])
 
  // ── Fetch roles from API (same as AddUserModal) ───────────────────────────
  // FIX: Previously used a hardcoded ROLE_MAP with fixed IDs (ADMIN=1, MANAGER=2 etc.)
  // which caused "Invalid role selected" because the actual DB IDs didn't match.
  // Now we fetch real roles from the backend just like AddUserModal does.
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
 
  // ── Populate form when user changes ──────────────────────────────────────
  useEffect(() => {
    if (user) {
      setForm({
        name:     user.name     || "",
        email:    user.email    || "",
        phone:    user.phone    || "",
        username: user.username || "",
        // FIX: carry the real role_id from the user object directly
        // Previously role_id was looked up from a hardcoded map by role name string
        // which failed whenever the name didn't exactly match the map key
        role_id:  user.role_id  || ""
      })
    }
  }, [user])
 
  if (!user) return null
 
  const updateField = (key: string, value: any) => {
    setForm((prev: any) => ({ ...prev, [key]: value }))
  }
 
  const handleSave = () => {
    if (!form.name?.trim()) {
      alert("Name is required")
      return
    }
    if (!form.role_id) {
      alert("Please select a role")
      return
    }
    if (!form.email?.trim()) {
      alert("Email is required")
      return
    }
 
    // FIX: payload now sends role_id directly — no name-to-id conversion needed
    const payload = {
      name:     form.name.trim(),
      email:    form.email.trim(),
      phone:    form.phone,
      username: form.username.trim(),
      role_id:  Number(form.role_id)
    }
 
    onSave(payload)
  }
 
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView showsVerticalScrollIndicator={false}>
 
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Edit User</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>×</Text>
              </TouchableOpacity>
            </View>
 
            {/* Name */}
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(v) => updateField("name", v)}
              placeholder="Enter full name"
              autoCapitalize="words"
            />
 
            {/* Role — Picker instead of free-text, seeded with real DB roles */}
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
 
            {/* Phone */}
            <View style={styles.phoneWrapper}>
              <PhoneInput
                label="Phone Number *"
                value={form.phone}
                onChange={(val: string) => updateField("phone", val)}
                required
              />
            </View>
 
            {/* Email */}
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              value={form.email}
              onChangeText={(v) => updateField("email", v)}
              placeholder="user@company.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
 
            {/* Username */}
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={[styles.input, styles.readOnly]}
              value={form.username}
              editable={false}
            />
 
            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
 
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Save Changes</Text>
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
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center"
  },
 
  modal: {
    width: 460,
    maxHeight: "85%",
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20
  },
 
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20
  },
 
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827"
  },
 
  close: {
    fontSize: 24,
    fontWeight: "400",
    color: "#6B7280",
    lineHeight: 24
  },
 
  label: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 6,
    fontWeight: "500"
  },
 
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    backgroundColor: "#F9FAFB",
    fontSize: 14,
    color: "#111827"
  },
 
  readOnly: {
    backgroundColor: "#F3F4F6",
    color: "#9CA3AF"
  },
 
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
    backgroundColor: "#F9FAFB",
    marginBottom: 14
  },
 
  picker: {
    height: 44,
    color: "#111827"
  },
 
  phoneWrapper: {
    marginBottom: 14
  },
 
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 10
  },
 
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
 
  cancelText: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "500"
  },
 
  saveBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8
  },
 
  saveText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14
  }
 
})