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
import { useState, useRef } from "react";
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
const EMPTY_FORM: FormState = { name: "", username: "", email: "", phone: DEFAULT_COUNTRY.dial };
const DEFAULT_PASSWORD = "Admin@123";
const hasLetter = (value: string) => /[A-Za-z]/.test(value);

export default function ManageAdmins() {
  const { admins, loading, submitting, createAdmin, updateAdmin, toggleAdminStatus } = useAdmins();
  const { width } = useWindowDimensions();

  // Breakpoints
  const isSmallPhone = width < 360;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1100;
  const isDesktop = width >= 1100;

  const useCardLayout = isMobile || isTablet;

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Admin | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  // ── Toast ────────────────────────────────────────────────────────────────────
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: string }>({
    visible: false, message: "", type: "error",
  });
  const toastTimerRef = useRef<any>(null);

  const showToast = (message: string, type = "error") => {
    setToast({ visible: true, message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast({ visible: false, message: "", type: "error" });
    }, 3500);
  };

  // ── Custom Confirm Dialog ─────────────────────────────────────────────────────
  const [confirmDialog, setConfirmDialog] = useState<{
    visible: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    confirmColor: string;
    onConfirm: () => void;
  }>({
    visible: false,
    title: "",
    message: "",
    confirmLabel: "Confirm",
    confirmColor: "#2f55ff",
    onConfirm: () => {},
  });

  const showConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel = "Confirm",
    confirmColor = "#2f55ff"
  ) => {
    setConfirmDialog({ visible: true, title, message, onConfirm, confirmLabel, confirmColor });
  };

  const hideConfirm = () => {
    setConfirmDialog((prev) => ({ ...prev, visible: false }));
  };

  const modalWidth = isSmallPhone
    ? width - 28
    : isMobile
    ? Math.min(width - 36, 380)
    : isTablet
    ? Math.min(width * 0.6, 520)
    : 480;

  /* ── Validation ── */
  const validate = (f: FormState): boolean => {
    const e: FormErrors = {};

    if (!f.name.trim()) {
      e.name = "Full name is required";
    } else if (!hasLetter(f.name)) {
      e.name = "Name must contain at least one letter";
    }

    if (!f.username.trim()) {
      e.username = "Username is required";
    } else if (!hasLetter(f.username)) {
      e.username = "Username must contain at least one letter";
    }

    if (!f.email.trim()) {
      e.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
      e.email = "Enter a valid email";
    }

    const detected = [...COUNTRIES]
      .sort((a, b) => b.dial.length - a.dial.length)
      .find((c) => f.phone.startsWith(c.dial)) ?? DEFAULT_COUNTRY;

    const local = f.phone.startsWith(detected.dial)
      ? f.phone.slice(detected.dial.length).replace(/\D/g, "")
      : f.phone.replace(/\D/g, "");

    if (!local) {
      e.phone = "Phone number is required";
    } else if (local.length < detected.minLength || local.length > detected.maxLength) {
      e.phone = `Enter a valid ${detected.minLength}–${detected.maxLength} digit number`;
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Create ── */
  const handleOpenCreate = () => { setForm(EMPTY_FORM); setErrors({}); setCreateOpen(true); };
  const handleCreate = async () => {
    if (!validate(form)) return;
    try {
      await createAdmin(
        { name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone },
        () => { setCreateOpen(false); setForm(EMPTY_FORM); setErrors({}); }
      );
    } catch (error: any) {
      showToast(error.message || "Failed to create admin");
    }
  };

  /* ── Edit ── */
  const handleOpenEdit = (admin: Admin) => {
    setForm({ name: admin.name, username: admin.username, email: admin.email, phone: admin.phone });
    setErrors({}); setEditTarget(admin); setEditOpen(true);
  };
  const handleEdit = async () => {
    if (!validate(form) || !editTarget) return;
    try {
      await updateAdmin(
        editTarget.id,
        { name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone },
        () => { setEditOpen(false); setEditTarget(null); setForm(EMPTY_FORM); setErrors({}); }
      );
    } catch (error: any) {
      showToast(error.message || "Failed to update admin");
    }
  };

  /* ── Confirm helpers (custom modal instead of window.confirm) ── */
  const confirmEdit = (item: Admin) => {
    showConfirm(
      "Edit Admin",
      `Are you sure you want to edit ${item.name}?`,
      () => handleOpenEdit(item),
      "Edit",
      "#2f55ff"
    );
  };

  const confirmToggle = (item: Admin) => {
    showConfirm(
      item.is_active ? "Deactivate Admin" : "Activate Admin",
      `Are you sure you want to ${item.is_active ? "deactivate" : "activate"} ${item.name}?`,
      () => toggleAdminStatus(item.id),
      item.is_active ? "Deactivate" : "Activate",
      item.is_active ? "#d97706" : "#059669"
    );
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
              let filtered = val;
              if (key === "name") filtered = val.replace(/[^a-zA-Z0-9 ]/g, "");
              if (key === "username") filtered = val.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
              setForm((f) => ({ ...f, [key]: filtered }));
              if ((errors as any)[key]) setErrors((e) => ({ ...e, [key]: undefined }));
            }}
            onBlur={() => {
              if (key === "name" || key === "username") {
                const value = (form as any)[key];
                if (!value?.trim()) return;
                if (!hasLetter(value)) {
                  setErrors((e) => ({
                    ...e,
                    [key]: key === "name"
                      ? "Name must contain at least one letter"
                      : "Username must contain at least one letter",
                  }));
                }
              }
            }}
            autoCapitalize={cap}
            keyboardType={keyboard}
          />
          {(errors as any)[key] && (
            <Text style={styles.errorText}>{(errors as any)[key]}</Text>
          )}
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

  /* ── Card renderer (phone + tablet) ── */
  const renderAdminCard = ({ item, index }: { item: Admin; index: number }) => (
    <View style={[styles.adminCard, index % 2 === 0 && styles.adminCardAlt]}>
      <View style={styles.adminCardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.adminCardInfo}>
          <Text style={styles.nameText} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.usernameText} numberOfLines={1}>@{item.username}</Text>
        </View>
        <View style={[styles.badge, item.is_active ? styles.badgeActive : styles.badgeInactive]}>
          <View style={[styles.statusDot, item.is_active ? styles.statusDotActive : styles.statusDotInactive]} />
          <Text style={[styles.badgeText, item.is_active ? styles.badgeTextActive : styles.badgeTextInactive]}>
            {item.is_active ? "Active" : "Inactive"}
          </Text>
        </View>
      </View>

      <View style={[styles.adminCardDetails, isTablet && styles.adminCardDetailsTablet]}>
        <View style={[styles.adminDetailItem, isTablet && styles.adminDetailItemHalf]}>
          <Text style={styles.adminDetailEmoji}>📧</Text>
          <Text style={styles.adminDetailValue} numberOfLines={1}>{item.email}</Text>
        </View>
        <View style={[styles.adminDetailItem, isTablet && styles.adminDetailItemHalf]}>
          <Text style={styles.adminDetailEmoji}>📞</Text>
          <Text style={styles.adminDetailValue} numberOfLines={1}>{item.phone}</Text>
        </View>
        <View style={[styles.adminDetailItem, isTablet && styles.adminDetailItemHalf]}>
          <Text style={styles.adminDetailEmoji}>📅</Text>
          <Text style={styles.adminDetailValue} numberOfLines={1}>
            {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
          </Text>
        </View>
      </View>

      <View style={styles.adminCardActions}>
        <Pressable style={[styles.cardBtn, styles.cardEditBtn]} onPress={() => confirmEdit(item)}>
          <Text style={styles.cardEditBtnText}>✏️  Edit</Text>
        </Pressable>
        <Pressable
          style={[styles.cardBtn, item.is_active ? styles.cardDeactivateBtn : styles.cardActivateBtn]}
          onPress={() => confirmToggle(item)}
        >
          <Text style={item.is_active ? styles.cardDeactivateBtnText : styles.cardActivateBtnText}>
            {item.is_active ? "⏸  Deactivate" : "▶  Activate"}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  /* ── Desktop table row ── */
  const renderAdminRow = ({ item, index }: { item: Admin; index: number }) => (
    <View style={[styles.row, index % 2 === 0 && styles.rowAlt]}>
      <View style={[styles.cell, styles.colAdmin]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.nameText} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.usernameText} numberOfLines={1}>@{item.username}</Text>
        </View>
      </View>

      <View style={[styles.cell, styles.colEmail]}>
        <Text style={styles.cellText} numberOfLines={1}>{item.email}</Text>
      </View>

      <View style={[styles.cell, styles.colPhone]}>
        <Text style={styles.cellText} numberOfLines={1}>{item.phone}</Text>
      </View>

      <View style={[styles.cell, styles.colStatus]}>
        <View style={[styles.badge, item.is_active ? styles.badgeActive : styles.badgeInactive]}>
          <View style={[styles.statusDot, item.is_active ? styles.statusDotActive : styles.statusDotInactive]} />
          <Text style={[styles.badgeText, item.is_active ? styles.badgeTextActive : styles.badgeTextInactive]}>
            {item.is_active ? "Active" : "Inactive"}
          </Text>
        </View>
      </View>

      <View style={[styles.cell, styles.colDate]}>
        <Text style={styles.cellText} numberOfLines={1}>
          {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
        </Text>
      </View>

      <View style={[styles.cell, styles.colActions]}>
        <Pressable style={[styles.tblBtn, styles.tblEditBtn]} onPress={() => confirmEdit(item)}>
          <Text style={styles.tblEditBtnText}>✏️  Edit</Text>
        </Pressable>
        <Pressable
          style={[styles.tblBtn, item.is_active ? styles.tblDeactivateBtn : styles.tblActivateBtn]}
          onPress={() => confirmToggle(item)}
        >
          <Text style={item.is_active ? styles.tblDeactivateBtnText : styles.tblActivateBtnText}>
            {item.is_active ? "⏸  Deactivate" : "▶  Activate"}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, isSmallPhone && styles.containerSmall]}>

      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, isSmallPhone && styles.titleSmall]}>Manage Admins</Text>
          <Text style={styles.subtitle}>
            {admins.length} super admin{admins.length !== 1 ? "s" : ""} registered
          </Text>
        </View>
        <Pressable
          style={[styles.createBtn, isSmallPhone && styles.createBtnSmall]}
          onPress={handleOpenCreate}
        >
          <Text style={styles.createBtnText}>
            {isSmallPhone ? "+ Admin" : "Create Admin"}
          </Text>
        </Pressable>
      </View>

      {/* CONTENT */}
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
      ) : useCardLayout ? (
        <FlatList
          data={admins}
          keyExtractor={(item) => item.id}
          renderItem={renderAdminCard}
          numColumns={isTablet ? 2 : 1}
          key={isTablet ? "2col" : "1col"}
          columnWrapperStyle={isTablet ? styles.tabletRow : undefined}
          contentContainerStyle={[
            styles.cardListContent,
            isTablet && styles.cardListContentTablet,
          ]}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.tableWrapper}>
          <View style={styles.tableHeader}>
            {[
              ["Admin",   styles.colAdmin],
              ["Email",   styles.colEmail],
              ["Phone",   styles.colPhone],
              ["Status",  styles.colStatus],
              ["Created", styles.colDate],
              ["Actions", styles.colActions],
            ].map(([label, colStyle]) => (
              <Text key={label as string} style={[styles.thCell, colStyle as any]}>{label}</Text>
            ))}
          </View>
          <FlatList
            data={admins}
            keyExtractor={(item) => item.id}
            renderItem={renderAdminRow}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {/* CREATE MODAL */}
      <Modal visible={createOpen} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modal, { width: modalWidth }]}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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
              <View style={[styles.modalActions, !isDesktop && styles.modalActionsMobile]}>
                <Pressable
                  style={[styles.cancelBtn, !isDesktop && styles.btnFull]}
                  onPress={() => { setCreateOpen(false); setErrors({}); }}
                  disabled={submitting}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.submitBtn, !isDesktop && styles.btnFull, submitting && styles.submitBtnDisabled]}
                  onPress={handleCreate}
                  disabled={submitting}
                >
                  {submitting
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.submitBtnText}>Create Admin</Text>}
                </Pressable>
              </View>
            </ScrollView>
          </View>

          {toast.visible && (
            <View style={[
              styles.alertPill,
              toast.type === "success" ? styles.alertSuccess : styles.alertError,
            ]}>
              <Text style={styles.alertIcon}>{toast.type === "success" ? "✓" : "⚠"}</Text>
              <Text style={styles.alertText} numberOfLines={2}>{toast.message}</Text>
            </View>
          )}
        </View>
      </Modal>

      {/* EDIT MODAL */}
      <Modal visible={editOpen} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modal, { width: modalWidth }]}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>Edit Super Admin</Text>
              <Text style={styles.modalSubtitle}>
                Update details for{" "}
                <Text style={{ fontWeight: "700" }}>{editTarget?.name}</Text>.
              </Text>
              {renderFormFields()}
              <View style={[styles.modalActions, !isDesktop && styles.modalActionsMobile]}>
                <Pressable
                  style={[styles.cancelBtn, !isDesktop && styles.btnFull]}
                  onPress={() => { setEditOpen(false); setEditTarget(null); setErrors({}); }}
                  disabled={submitting}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.submitBtn, !isDesktop && styles.btnFull, submitting && styles.submitBtnDisabled]}
                  onPress={handleEdit}
                  disabled={submitting}
                >
                  {submitting
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.submitBtnText}>Save Changes</Text>}
                </Pressable>
              </View>
            </ScrollView>
          </View>

          {toast.visible && (
            <View style={[
              styles.alertPill,
              toast.type === "success" ? styles.alertSuccess : styles.alertError,
            ]}>
              <Text style={styles.alertIcon}>{toast.type === "success" ? "✓" : "⚠"}</Text>
              <Text style={styles.alertText} numberOfLines={2}>{toast.message}</Text>
            </View>
          )}
        </View>
      </Modal>

      {/* CUSTOM CONFIRM DIALOG */}
      <Modal visible={confirmDialog.visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.confirmModal}>
            {/* Icon circle */}
            <View style={[
              styles.confirmIconWrap,
              { backgroundColor: confirmDialog.confirmColor + "18" },
            ]}>
              <Text style={styles.confirmIconEmoji}>
                {confirmDialog.confirmLabel === "Edit"
                  ? "✏️"
                  : confirmDialog.confirmLabel === "Deactivate"
                  ? "⏸️"
                  : confirmDialog.confirmLabel === "Activate"
                  ? "▶️"
                  : "❓"}
              </Text>
            </View>

            {/* Title */}
            <Text style={styles.confirmTitle}>{confirmDialog.title}</Text>

            {/* Message */}
            <Text style={styles.confirmMessage}>{confirmDialog.message}</Text>

            {/* Divider */}
            <View style={styles.confirmDivider} />

            {/* Actions */}
            <View style={styles.confirmActions}>
              <Pressable style={styles.confirmCancelBtn} onPress={hideConfirm}>
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.confirmOkBtn, { backgroundColor: confirmDialog.confirmColor }]}
                onPress={() => {
                  confirmDialog.onConfirm();
                  hideConfirm();
                }}
              >
                <Text style={styles.confirmOkText}>{confirmDialog.confirmLabel}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#f4f6fb" },
  containerSmall: { padding: 12 },

  // ── Header ──────────────────────────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    gap: 12,
  },
  title: { fontSize: 22, fontWeight: "700", color: "#111827" },
  titleSmall: { fontSize: 18 },
  subtitle: { fontSize: 13, color: "#6b7280", marginTop: 3 },
  createBtn: {
    backgroundColor: "#2f55ff",
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 9, flexShrink: 0,
  },
  createBtnSmall: { paddingHorizontal: 12, paddingVertical: 8 },
  createBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },

  // ── Desktop table wrapper ────────────────────────────────────────────────────
  tableWrapper: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 13,
    backgroundColor: "#f8f9fc",
    borderBottomWidth: 1.5,
    borderBottomColor: "#e5e7eb",
  },
  thCell: {
    fontSize: 11, fontWeight: "700", color: "#9ca3af",
    textTransform: "uppercase", letterSpacing: 0.7,
  },

  // Flex columns
  colAdmin:   { flex: 2,   flexDirection: "row", alignItems: "center", paddingRight: 10 },
  colEmail:   { flex: 2.2, paddingRight: 10 },
  colPhone:   { flex: 1.6, paddingRight: 10 },
  colStatus:  { flex: 1.1, paddingRight: 10 },
  colDate:    { flex: 1.1, paddingRight: 10 },
  colActions: { flex: 2,   flexDirection: "row", alignItems: "center", gap: 7 },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    minHeight: 64,
  },
  rowAlt: { backgroundColor: "#fafbfd" },
  cell: { flexDirection: "row", alignItems: "center" },
  cellText: { fontSize: 13.5, color: "#374151" },

  // Desktop table action buttons
  tblBtn: {
    paddingVertical: 6, paddingHorizontal: 11,
    borderRadius: 7, borderWidth: 1,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  tblEditBtn:           { borderColor: "#bfdbfe", backgroundColor: "#eff6ff" },
  tblEditBtnText:       { fontSize: 12.5, color: "#1d4ed8", fontWeight: "600" },
  tblDeactivateBtn:     { borderColor: "#fde68a", backgroundColor: "#fffbeb" },
  tblDeactivateBtnText: { fontSize: 12.5, color: "#92400e", fontWeight: "600" },
  tblActivateBtn:       { borderColor: "#6ee7b7", backgroundColor: "#ecfdf5" },
  tblActivateBtnText:   { fontSize: 12.5, color: "#065f46", fontWeight: "600" },

  // ── Card layout ───────────────────────────────────────────────────────────────
  cardListContent: { padding: 12, gap: 10 },
  cardListContentTablet: { padding: 16, gap: 14 },
  tabletRow: { gap: 14 },

  adminCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 10,
    gap: 14,
    flex: 1,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
  },
  adminCardAlt: { backgroundColor: "#fafafa" },
  adminCardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  adminCardInfo: { flex: 1, minWidth: 0 },

  adminCardDetails: { gap: 8 },
  adminCardDetailsTablet: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  adminDetailItem: { flexDirection: "row", gap: 6, alignItems: "center" },
  adminDetailItemHalf: { width: "48%" },
  adminDetailEmoji: { fontSize: 14, width: 20, flexShrink: 0 },
  adminDetailValue: { flex: 1, fontSize: 13, color: "#374151", fontWeight: "500" },

  adminCardActions: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  cardBtn: {
    flex: 1, minWidth: 70,
    paddingVertical: 9, paddingHorizontal: 10,
    borderRadius: 8, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  cardEditBtn:           { borderColor: "#bfdbfe", backgroundColor: "#eff6ff" },
  cardEditBtnText:       { fontSize: 13, color: "#1d4ed8", fontWeight: "600" },
  cardDeactivateBtn:     { borderColor: "#fde68a", backgroundColor: "#fffbeb" },
  cardDeactivateBtnText: { fontSize: 13, color: "#92400e", fontWeight: "600" },
  cardActivateBtn:       { borderColor: "#6ee7b7", backgroundColor: "#ecfdf5" },
  cardActivateBtnText:   { fontSize: 13, color: "#065f46", fontWeight: "600" },

  // ── Shared ────────────────────────────────────────────────────────────────────
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "#ede9fe",
    justifyContent: "center", alignItems: "center",
    marginRight: 10, flexShrink: 0,
  },
  avatarText:   { fontSize: 14, fontWeight: "700", color: "#6d28d9" },
  nameText:     { fontSize: 14, fontWeight: "600", color: "#111827" },
  usernameText: { fontSize: 12, color: "#9ca3af", marginTop: 2 },

  badge: {
    flexDirection: "row", alignSelf: "flex-start", alignItems: "center",
    paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, gap: 5,
  },
  badgeActive:       { backgroundColor: "#d1fae5" },
  badgeInactive:     { backgroundColor: "#fee2e2" },
  badgeText:         { fontSize: 12, fontWeight: "600" },
  badgeTextActive:   { color: "#065f46" },
  badgeTextInactive: { color: "#991b1b" },
  statusDot:         { width: 6, height: 6, borderRadius: 3 },
  statusDotActive:   { backgroundColor: "#10b981" },
  statusDotInactive: { backgroundColor: "#ef4444" },

  // ── Empty / loading ───────────────────────────────────────────────────────────
  emptyState: {
    flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60, gap: 8,
  },
  emptyIcon:    { fontSize: 36 },
  emptyText:    { fontSize: 15, fontWeight: "600", color: "#374151" },
  emptySubtext: { fontSize: 13, color: "#9ca3af" },

  // ── Modal ─────────────────────────────────────────────────────────────────────
  overlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center", alignItems: "center", padding: 16,
  },
  modal: {
    maxHeight: "90%", backgroundColor: "#fff", padding: 24, borderRadius: 16,
    elevation: 10, shadowColor: "#000", shadowOpacity: 0.2,
    shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
  },
  modalTitle:    { fontSize: 18, fontWeight: "700", color: "#111827", marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: "#6b7280", marginBottom: 18, lineHeight: 18 },

  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "600", color: "#374151", marginBottom: 5 },
  input: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 14, color: "#111827", backgroundColor: "#fff",
  },
  inputError: { borderColor: "#f87171" },
  errorText:  { fontSize: 11, color: "#dc2626", marginTop: 4 },

  infoBox: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb",
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10,
  },
  infoLabel: { fontSize: 13, color: "#6b7280" },
  infoValue: { fontSize: 13, fontWeight: "600", color: "#374151" },
  roleBox: {
    backgroundColor: "#eff6ff", borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 18,
  },
  roleText: { fontSize: 13, fontWeight: "600", color: "#2f55ff" },

  modalActions:       { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 4 },
  modalActionsMobile: { flexDirection: "column-reverse", gap: 8 },
  cancelBtn: {
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 8, borderWidth: 1, borderColor: "#d1d5db", alignItems: "center",
  },
  cancelBtnText:     { fontSize: 14, color: "#374151", fontWeight: "500" },
  submitBtn: {
    backgroundColor: "#2f55ff", paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 8, minWidth: 110, alignItems: "center",
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText:     { color: "#fff", fontWeight: "600", fontSize: 14 },
  btnFull:           { width: "100%" },

  // ── Toast pill ────────────────────────────────────────────────────────────────
  alertPill: {
    flexDirection: "row", alignItems: "center", gap: 8,
    alignSelf: "center", paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 24, marginTop: 10, maxWidth: 480,
    shadowColor: "#000", shadowOpacity: 0.18,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 8,
  },
  alertSuccess: { backgroundColor: "#16A34A" },
  alertError:   { backgroundColor: "#DC2626" },
  alertIcon:    { color: "#fff", fontSize: 14, fontWeight: "700" },
  alertText:    { color: "#fff", fontWeight: "600", flexShrink: 1, fontSize: 13 },

  // ── Custom Confirm Dialog ─────────────────────────────────────────────────────
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 24,
    width: 320,
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  confirmIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    justifyContent: "center", alignItems: "center",
    marginBottom: 18,
  },
  confirmIconEmoji: { fontSize: 32 },
  confirmTitle: {
    fontSize: 17, fontWeight: "700", color: "#111827",
    marginBottom: 8, textAlign: "center",
  },
  confirmMessage: {
    fontSize: 14, color: "#6b7280",
    textAlign: "center", lineHeight: 21,
    marginBottom: 22,
  },
  confirmDivider: {
    width: "100%", height: 1,
    backgroundColor: "#f3f4f6", marginBottom: 20,
  },
  confirmActions: {
    flexDirection: "row", gap: 10, width: "100%",
  },
  confirmCancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1.5, borderColor: "#e5e7eb",
    alignItems: "center", backgroundColor: "#fff",
  },
  confirmCancelText: {
    fontSize: 14, fontWeight: "600", color: "#374151",
  },
  confirmOkBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    alignItems: "center",
  },
  confirmOkText: {
    fontSize: 14, fontWeight: "700", color: "#fff",
  },
});