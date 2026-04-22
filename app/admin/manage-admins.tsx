import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  Modal,
  FlatList,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useState } from "react";
import PhoneInput from "@/components/PhoneInput";
import { COUNTRIES } from "@/constants/countries";
import { useAdmins } from "@/hooks/useAdmins";
import { Admin } from "@/services/admin.service";

interface FormState {
  name: string; username: string; email: string; phone: string;
}
interface FormErrors {
  name?: string; username?: string; email?: string; phone?: string;
}

const DEFAULT_COUNTRY = COUNTRIES.find((c) => c.code === "IN") ?? COUNTRIES[0];
const EMPTY_FORM: FormState = {
  name: "", username: "", email: "",
  phone: DEFAULT_COUNTRY.dial,
};
const DEFAULT_PASSWORD = "Admin@123";

// Minimum column widths for the admin table
const COL = { admin: 160, email: 180, phone: 140, status: 90, date: 100, actions: 160 };
const TABLE_MIN_WIDTH = Object.values(COL).reduce((a, b) => a + b, 0) + 32;

export default function ManageAdmins() {
  const {
    admins, loading, submitting,
    createAdmin, updateAdmin, deleteAdmin, toggleAdminStatus,
  } = useAdmins();

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Admin | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  /* ── Validation ── */
  const validate = (f: FormState): boolean => {
    const e: FormErrors = {};
    if (!f.name.trim()) e.name = "Full name is required";
    if (!f.username.trim()) e.username = "Username is required";
    if (!f.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email";
    const detected = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length)
      .find((c) => f.phone.startsWith(c.dial)) ?? DEFAULT_COUNTRY;
    const local = f.phone.startsWith(detected.dial)
      ? f.phone.slice(detected.dial.length).replace(/\D/g, "")
      : f.phone.replace(/\D/g, "");
    if (!local) e.phone = "Phone number is required";
    else if (local.length < detected.minLength || local.length > detected.maxLength)
      e.phone = `Enter a valid ${detected.minLength}–${detected.maxLength} digit number`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Create ── */
  const handleOpenCreate = () => { setForm(EMPTY_FORM); setErrors({}); setCreateOpen(true); };
  const handleCreate = () => {
    if (!validate(form)) return;
    createAdmin({ name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone }, () => {
      setCreateOpen(false); setForm(EMPTY_FORM); setErrors({});
    });
  };

  /* ── Edit ── */
  const handleOpenEdit = (admin: Admin) => {
    setForm({ name: admin.name, username: admin.username, email: admin.email, phone: admin.phone });
    setErrors({}); setEditTarget(admin); setEditOpen(true);
  };
  const handleEdit = () => {
    if (!validate(form) || !editTarget) return;
    updateAdmin(editTarget.id, { name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone }, () => {
      setEditOpen(false); setEditTarget(null); setForm(EMPTY_FORM); setErrors({});
    });
  };

  const confirmEdit   = (item: Admin) => { if (window.confirm(`Edit ${item.name}?`)) handleOpenEdit(item); };
  const confirmToggle = (item: Admin) => {
    if (window.confirm(`${item.is_active ? "Deactivate" : "Activate"} ${item.name}?`))
      toggleAdminStatus(item.id);
  };

  /* ── Form fields ── */
  const renderFormFields = () => (
    <>
      {[
        { key: "name", label: "Full Name *", cap: "words" as any },
        { key: "username", label: "Username *", cap: "none" as any },
        { key: "email", label: "Email *", cap: "none" as any, keyboard: "email-address" as any },
      ].map(({ key, label, cap, keyboard }) => (
        <View key={key} style={styles.fieldGroup}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={[styles.input, (errors as any)[key] ? styles.inputError : null]}
            value={(form as any)[key]}
            onChangeText={(val) => {
              setForm((f) => ({ ...f, [key]: key === "username" ? val.toLowerCase() : val }));
              if ((errors as any)[key]) setErrors((e) => ({ ...e, [key]: undefined }));
            }}
            autoCapitalize={cap}
            keyboardType={keyboard}
          />
          {(errors as any)[key] && <Text style={styles.errorText}>{(errors as any)[key]}</Text>}
        </View>
      ))}

      <View style={styles.fieldGroup}>
        <PhoneInput
          label="Phone Number *"
          value={form.phone}
          error={errors.phone}
          onChange={(val: string) => {
            setForm((f) => ({ ...f, phone: val }));
            if (errors.phone) setErrors((e) => ({ ...e, phone: undefined }));
          }}
          required
        />
      </View>
    </>
  );

  /* ── Table row ── */
  const renderAdmin = ({ item, index }: { item: Admin; index: number }) => (
    <View style={[styles.row, index % 2 === 0 && styles.rowAlt]}>

      {/* Admin */}
      <View style={[styles.cell, { width: COL.admin }]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.nameText} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.usernameText} numberOfLines={1}>@{item.username}</Text>
        </View>
      </View>

      {/* Email */}
      <View style={[styles.cell, { width: COL.email }]}>
        <Text style={styles.cellText} numberOfLines={1}>{item.email}</Text>
      </View>

      {/* Phone */}
      <View style={[styles.cell, { width: COL.phone }]}>
        <Text style={styles.cellText} numberOfLines={1}>{item.phone}</Text>
      </View>

      {/* Status */}
      <View style={[styles.cell, { width: COL.status }]}>
        <View style={[styles.badge, item.is_active ? styles.badgeActive : styles.badgeInactive]}>
          <Text style={[styles.badgeText, item.is_active ? styles.badgeTextActive : styles.badgeTextInactive]}>
            {item.is_active ? "Active" : "Inactive"}
          </Text>
        </View>
      </View>

      {/* Date */}
      <View style={[styles.cell, { width: COL.date }]}>
        <Text style={styles.cellText} numberOfLines={1}>
          {new Date(item.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
        </Text>
      </View>

      {/* Actions */}
      <View style={[styles.cell, { width: COL.actions, gap: 6 }]}>
        <Pressable style={[styles.actionBtn, styles.editBtn]} onPress={() => confirmEdit(item)}>
          <Text style={styles.editBtnText}>Edit</Text>
        </Pressable>
        <Pressable
          style={[styles.actionBtn, styles.deleteBtn, !item.is_active && styles.disabledBtn]}
          onPress={() => confirmToggle(item)}
        >
          <Text style={[styles.deleteBtnText, !item.is_active && styles.disabledBtnText]}>
            {item.is_active ? "Deactivate" : "Activate"}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  /* ── UI ── */
  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={[styles.header, isMobile && styles.headerMobile]}>
        <View>
          <Text style={[styles.title, isMobile && styles.titleMobile]}>
            Admin Management
          </Text>
          <Text style={styles.subtitle}>
            {admins.length} super admin{admins.length !== 1 ? "s" : ""} registered
          </Text>
        </View>

        <Pressable
          style={[styles.createBtn, isMobile && styles.createBtnFull]}
          onPress={handleOpenCreate}
        >
          <Text style={styles.createBtnText}>+ Create Admin</Text>
        </Pressable>
      </View>

      {/* Table — horizontal scroll on mobile */}
      <View style={styles.tableWrapper}>

        {/* Column headers */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ minWidth: TABLE_MIN_WIDTH }}>

            <View style={styles.tableHeader}>
              {[
                { label: "Admin",   w: COL.admin },
                { label: "Email",   w: COL.email },
                { label: "Phone",   w: COL.phone },
                { label: "Status",  w: COL.status },
                { label: "Created", w: COL.date },
                { label: "Actions", w: COL.actions },
              ].map(({ label, w }) => (
                <Text key={label} style={[styles.thCell, { width: w }]}>{label}</Text>
              ))}
            </View>

            {loading ? (
              <View style={styles.emptyState}>
                <ActivityIndicator color="#2f55ff" size="large" />
                <Text style={styles.emptyText}>Loading admins...</Text>
              </View>
            ) : admins.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>👤</Text>
                <Text style={styles.emptyText}>No admins found</Text>
                <Text style={styles.emptySubtext}>Create your first super admin to get started</Text>
              </View>
            ) : (
              <FlatList
                data={admins}
                keyExtractor={(item) => item.id}
                renderItem={renderAdmin}
                showsVerticalScrollIndicator={false}
              />
            )}

          </View>
        </ScrollView>
      </View>

      {/* Create Modal */}
      <Modal visible={createOpen} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Create Super Admin</Text>
              <Text style={styles.modalSubtitle}>Fill in the details below to add a new super admin.</Text>
              {renderFormFields()}
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>🔑 Default Password</Text>
                <Text style={styles.infoValue}>{DEFAULT_PASSWORD}</Text>
              </View>
              <View style={styles.roleBox}>
                <Text style={styles.roleText}>Role: SUPER ADMIN</Text>
              </View>
              <View style={[styles.modalActions, isMobile && styles.modalActionsMobile]}>
                <Pressable style={[styles.cancelBtn, isMobile && styles.btnFull]} onPress={() => { setCreateOpen(false); setErrors({}); }} disabled={submitting}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={[styles.submitBtn, isMobile && styles.btnFull, submitting && styles.submitBtnDisabled]} onPress={handleCreate} disabled={submitting}>
                  {submitting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitBtnText}>Create Admin</Text>}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal visible={editOpen} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Edit Super Admin</Text>
              <Text style={styles.modalSubtitle}>Update details for <Text style={{ fontWeight: "700" }}>{editTarget?.name}</Text>.</Text>
              {renderFormFields()}
              <View style={[styles.modalActions, isMobile && styles.modalActionsMobile]}>
                <Pressable style={[styles.cancelBtn, isMobile && styles.btnFull]} onPress={() => { setEditOpen(false); setEditTarget(null); setErrors({}); }} disabled={submitting}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={[styles.submitBtn, isMobile && styles.btnFull, submitting && styles.submitBtnDisabled]} onPress={handleEdit} disabled={submitting}>
                  {submitting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitBtnText}>Save Changes</Text>}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({

  container: { flex: 1, padding: 20, backgroundColor: "#f8f9fb" },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  headerMobile: { flexDirection: "column", gap: 12 },

  title: { fontSize: 22, fontWeight: "700", color: "#111827" },
  titleMobile: { fontSize: 18 },
  subtitle: { fontSize: 13, color: "#6b7280", marginTop: 2 },

  createBtn: { backgroundColor: "#2f55ff", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  createBtnFull: { width: "100%", alignItems: "center" },
  createBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },

  tableWrapper: { flex: 1, backgroundColor: "#fff", borderRadius: 12, overflow: "hidden", elevation: 2 },
  tableHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "#f3f4f6", borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  thCell: { fontSize: 11, fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.5 },

  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  rowAlt: { backgroundColor: "#fafafa" },

  cell: { flexDirection: "row", alignItems: "center", paddingRight: 8 },
  cellText: { fontSize: 13, color: "#374151" },

  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#ede9fe", justifyContent: "center", alignItems: "center", marginRight: 8 },
  avatarText: { fontSize: 14, fontWeight: "700", color: "#6d28d9" },
  nameText: { fontSize: 14, fontWeight: "600", color: "#111827" },
  usernameText: { fontSize: 12, color: "#9ca3af", marginTop: 1 },

  badge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeActive: { backgroundColor: "#d1fae5" },
  badgeInactive: { backgroundColor: "#fee2e2" },
  badgeText: { fontSize: 11, fontWeight: "600" },
  badgeTextActive: { color: "#065f46" },
  badgeTextInactive: { color: "#991b1b" },

  actionBtn: { paddingVertical: 6, paddingHorizontal: 8, borderRadius: 6, borderWidth: 1, alignItems: "center" },
  editBtn: { borderColor: "#93c5fd" },
  editBtnText: { fontSize: 12, color: "#1d4ed8", fontWeight: "600" },
  deleteBtn: { borderColor: "#fca5a5" },
  deleteBtnText: { fontSize: 12, color: "#dc2626", fontWeight: "600" },
  disabledBtn: { borderColor: "#e5e7eb", backgroundColor: "#f9fafb" },
  disabledBtnText: { color: "#9ca3af" },

  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60, gap: 8 },
  emptyIcon: { fontSize: 36 },
  emptyText: { fontSize: 15, fontWeight: "600", color: "#374151" },
  emptySubtext: { fontSize: 13, color: "#9ca3af" },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", alignItems: "center", padding: 16 },
  modal: { width: "100%", maxWidth: 460, maxHeight: "90%", backgroundColor: "#fff", padding: 24, borderRadius: 14, elevation: 8 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#111827", marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: "#6b7280", marginBottom: 18 },

  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "600", color: "#374151", marginBottom: 5 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: "#111827", backgroundColor: "#fff" },
  inputError: { borderColor: "#f87171" },
  errorText: { fontSize: 11, color: "#dc2626", marginTop: 4 },

  infoBox: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10 },
  infoLabel: { fontSize: 13, color: "#6b7280" },
  infoValue: { fontSize: 13, fontWeight: "600", color: "#374151" },
  roleBox: { backgroundColor: "#eff6ff", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 18 },
  roleText: { fontSize: 13, fontWeight: "600", color: "#2f55ff" },

  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 4 },
  modalActionsMobile: { flexDirection: "column-reverse", gap: 8 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: "#d1d5db", alignItems: "center" },
  cancelBtnText: { fontSize: 14, color: "#374151", fontWeight: "500" },
  submitBtn: { backgroundColor: "#2f55ff", paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, minWidth: 110, alignItems: "center" },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  btnFull: { width: "100%" },
});