import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Switch,
  Modal,
  Pressable,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";  // ← ADD THIS IMPORT
import { useOutlets } from "../../hooks/useOutlets";
import { useOutlet } from "../../context/OutletContext";      // ← ADD THIS IMPORT
import api from "../../services/api";
import { router } from "../../navigation/router";

// ─── Column definitions ───────────────────────────────────────────────────────

type ColumnKey =
  | "restaurant_brand_name"
  | "legal_business_name"
  | "city"
  | "mobile_primary"
  | "email_primary"
  | "is_active";

type Column = { key: ColumnKey; label: string; flex: number };

const COLUMNS: Column[] = [
  { key: "restaurant_brand_name", label: "Restaurant",  flex: 2 },
  { key: "legal_business_name",   label: "Legal Name",  flex: 1.8 },
  { key: "city",                  label: "City",        flex: 1 },
  { key: "mobile_primary",        label: "Phone",       flex: 1.4 },
  { key: "email_primary",         label: "Email",       flex: 2 },
];

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <View style={[badgeStyles.badge, isActive ? badgeStyles.activeBadge : badgeStyles.inactiveBadge]}>
      <View style={[badgeStyles.dot, { backgroundColor: isActive ? "#22C55E" : "#EF4444" }]} />
      <Text style={[badgeStyles.text, { color: isActive ? "#15803D" : "#B91C1C" }]}>
        {isActive ? "Active" : "Inactive"}
      </Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  activeBadge:   { backgroundColor: "#DCFCE7" },
  inactiveBadge: { backgroundColor: "#FEE2E2" },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 11, fontWeight: "700", letterSpacing: 0.2 },
});

// ─── Custom Popup Alert Modal ─────────────────────────────────────────────────

type PopupButton = {
  text: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
};

type PopupProps = {
  visible: boolean;
  icon?: string;
  title: string;
  message: string;
  buttons: PopupButton[];
  onDismiss: () => void;
};

function PopupAlert({ visible, icon, title, message, buttons, onDismiss }: PopupProps) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View style={popupStyles.overlay}>
        <View style={popupStyles.card}>
          {icon ? <Text style={popupStyles.icon}>{icon}</Text> : null}
          <Text style={popupStyles.title}>{title}</Text>
          <Text style={popupStyles.message}>{message}</Text>
          <View style={popupStyles.btnRow}>
            {buttons.map((btn, i) => (
              <Pressable
                key={i}
                style={({ pressed }) => [
                  popupStyles.btn,
                  btn.style === "destructive" && popupStyles.btnDestructive,
                  btn.style === "cancel"      && popupStyles.btnCancel,
                  btn.style === "default"     && popupStyles.btnPrimary,
                  !btn.style                  && popupStyles.btnPrimary,
                  pressed && popupStyles.btnPressed,
                ]}
                onPress={() => {
                  onDismiss();
                  btn.onPress?.();
                }}
              >
                <Text
                  style={[
                    popupStyles.btnText,
                    btn.style === "cancel"      && popupStyles.btnTextCancel,
                    btn.style === "destructive" && popupStyles.btnTextDestructive,
                  ]}
                >
                  {btn.text}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const popupStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 20,
  },
  icon: {
    fontSize: 44,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  message: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 24,
  },
  btnRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  btn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  btnPrimary: {
    backgroundColor: "#4F46E5",
  },
  btnCancel: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  btnDestructive: {
    backgroundColor: "#EF4444",
  },
  btnPressed: {
    opacity: 0.82,
  },
  btnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  btnTextCancel: {
    color: "#475569",
  },
  btnTextDestructive: {
    color: "#FFFFFF",
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function OutletsScreen() {
  const { outlets, loading, refresh } = useOutlets();

  // ── FIX 1: Re-fetch whenever this screen comes back into focus ──────────────
  // This handles the case where the user navigates to outlet-onboarding (edit/add),
  // makes changes, and returns. Without this the list stays stale.
  useFocusEffect(
    React.useCallback(() => {
      refresh();
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ── FIX 2: Also re-fetch when the selected outlet changes in the dropdown ───
  // useOutlets should already react to outlet changes if it reads from OutletContext,
  // but if it doesn't, this ensures it.
  const { selectedOutlet } = useOutlet();
  const prevOutletRef = React.useRef(selectedOutlet?.client_id);
  React.useEffect(() => {
    if (
      prevOutletRef.current !== undefined &&
      prevOutletRef.current !== selectedOutlet?.client_id
    ) {
      refresh();
    }
    prevOutletRef.current = selectedOutlet?.client_id;
  }, [selectedOutlet?.client_id]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalOutlets = outlets.length;

  // ── Popup state ──────────────────────────────────────────────────────────────
  const [popup, setPopup] = React.useState<{
    visible: boolean;
    icon?: string;
    title: string;
    message: string;
    buttons: PopupButton[];
  }>({
    visible: false,
    title: "",
    message: "",
    buttons: [],
  });

  const showPopup = (config: Omit<typeof popup, "visible">) =>
    setPopup({ ...config, visible: true });

  const dismissPopup = () =>
    setPopup((prev) => ({ ...prev, visible: false }));

  // ── Plan / sort state ────────────────────────────────────────────────────────
  const [planInfo, setPlanInfo] = React.useState<{
    outlets_allowed: number;
    current_outlets: number;
    is_limit_reached: boolean;
    plan_name: string;
  } | null>(null);

  const [sortKey, setSortKey] = React.useState<ColumnKey>("restaurant_brand_name");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await api.get("/clients/plans/current", {
          headers: { "X-Skip-Outlet-Header": "true" },
        });
        setPlanInfo(res.data.data);
      } catch (err: any) {
        // Non-fatal — plan info is for display only
      }
    };
    fetchPlan();
  }, [outlets]);

  const isLimitReached =
    planInfo?.is_limit_reached === true ||
    (planInfo !== null &&
      outlets.filter((o: any) => !o.is_parent).length >= planInfo.outlets_allowed);

  const handleSort = (key: ColumnKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const sorted = [...outlets].sort((a: any, b: any) => {
    const av = (a[sortKey] || "").toString().toLowerCase();
    const bv = (b[sortKey] || "").toString().toLowerCase();
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    return sortDir === "asc" ? cmp : -cmp;
  });

  // ── Toggle Active / Inactive ─────────────────────────────────────────────────
  const toggleStatusFromList = (item: any) => {
    if (item.is_parent) {
      showPopup({
        icon: "🔒",
        title: "Not Allowed",
        message: "The main branch outlet cannot be deactivated.",
        buttons: [{ text: "OK", style: "default" }],
      });
      return;
    }

    const willBeActive = !item.is_active;

    showPopup({
      icon: willBeActive ? "✅" : "⚠️",
      title: willBeActive ? "Activate Outlet?" : "Deactivate Outlet?",
      message: willBeActive
        ? `"${item.restaurant_brand_name}" will be set to Active and accessible to staff.`
        : `"${item.restaurant_brand_name}" will be set to Inactive. Staff logins for this outlet will be disabled.`,
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: willBeActive ? "Activate" : "Deactivate",
          style: willBeActive ? "default" : "destructive",
          onPress: async () => {
            try {
              setTogglingId(item.client_id);
              await api.patch(
                `/clients/children/${item.client_id}/toggle-status`,
                {},
                { headers: { "X-Skip-Outlet-Header": "true" } }
              );
              refresh();
              showPopup({
                icon: willBeActive ? "" : "",
                title: "Status Updated",
                message: `"${item.restaurant_brand_name}" is now ${willBeActive ? "Active" : "Inactive"}.`,
                buttons: [{ text: "OK", style: "default" }],
              });
            } catch (err: any) {
              const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Failed to update outlet status. Please try again.";
              showPopup({
                icon: "",
                title: "Status Update Failed",
                message: msg,
                buttons: [{ text: "OK", style: "default" }],
              });
            } finally {
              setTogglingId(null);
            }
          },
        },
      ],
    });
  };

  // ── Open Info ────────────────────────────────────────────────────────────────
  const openInfo = async (item: any) => {
    let outletData = item;
    try {
      const res = await api.get(`/clients/children/${item.client_id}`);
      const fresh = res.data?.data || res.data;
      if (fresh && fresh.client_id) outletData = fresh;
    } catch (_err) {
      // Non-fatal: fall back to list data silently
    }
    router.push({
      pathname: "/client/outlet-onboarding",
      params: { client: outletData, viewOnly: true },
    });
  };

  // ── Edit ─────────────────────────────────────────────────────────────────────
  const handleEdit = (client: any) => {
    showPopup({
      icon: "✏️",
      title: "Edit Outlet",
      message: `You are about to edit "${client.restaurant_brand_name}". Any changes will be saved upon submission.`,
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "default",
          onPress: () => {
            router.push({
              pathname: "/client/outlet-onboarding",
              params: { client, viewOnly: false },
            });
            // Note: refresh() is called automatically via useFocusEffect
            // when this screen regains focus after navigation returns
          },
        },
      ],
    });
  };

  // ── Delete ───────────────────────────────────────────────────────────────────
  const handleDelete = (client: any) => {
    if (client.is_parent) {
      showPopup({
        icon: "🔒",
        title: "Cannot Delete",
        message: "The main branch outlet cannot be deleted.",
        buttons: [{ text: "OK", style: "default" }],
      });
      return;
    }

    showPopup({
      icon: "🗑️",
      title: "Delete Outlet?",
      message: `Are you sure you want to delete "${client.restaurant_brand_name}"? This action will deactivate the outlet and cannot be undone.`,
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/clients/children/${client.client_id}`);
              refresh();
              showPopup({
                icon: "",
                title: "Outlet Deleted",
                message: `"${client.restaurant_brand_name}" has been removed successfully.`,
                buttons: [{ text: "OK", style: "default" }],
              });
            } catch (error: any) {
              const msg =
                error?.response?.data?.message || "Failed to delete outlet. Please try again.";
              showPopup({
                icon: "",
                title: "Delete Failed",
                message: msg,
                buttons: [{ text: "OK", style: "default" }],
              });
            }
          },
        },
      ],
    });
  };

  // ── Add Outlet ───────────────────────────────────────────────────────────────
  const handleAddOutlet = () => {
    if (isLimitReached) {
      showPopup({
        icon: "",
        title: "Outlet Limit Reached",
        message: planInfo
          ? `Your plan "${planInfo.plan_name}" allows ${planInfo.outlets_allowed} outlet(s). Please upgrade your plan to add more outlets.`
          : "You have reached the outlet limit. Please upgrade your plan.",
        buttons: [{ text: "OK", style: "default" }],
      });
      return;
    }
    router.push("/client/outlet-onboarding");
    // Note: refresh() fires automatically via useFocusEffect when screen regains focus
  };

  // ─── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <View style={styles.screen}>

      {/* ── Custom Popup Alert ── */}
      <PopupAlert
        visible={popup.visible}
        icon={popup.icon}
        title={popup.title}
        message={popup.message}
        buttons={popup.buttons}
        onDismiss={dismissPopup}
      />

      {/* ── Page Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Outlets</Text>
          <View style={styles.headerMetaRow}>
            <Text style={styles.headerSub}>
              {loading
                ? "Loading…"
                : `${totalOutlets} outlet${totalOutlets !== 1 ? "s" : ""} registered`}
            </Text>
            {planInfo && (
  <>
    <View style={styles.metaDot} />
    <Text style={styles.limitText}>
      {Math.max(
        planInfo.outlets_allowed -
          outlets.filter((o: any) => !o.is_parent).length,
        0
      )}{" "}
      outlets left
    </Text>
  </>
)}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.addBtn, isLimitReached && styles.addBtnDisabled]}
          onPress={handleAddOutlet}
          activeOpacity={isLimitReached ? 1 : 0.85}
        >
          <Text style={styles.addBtnPlus}>+</Text>
          <Text style={styles.addBtnText}>Add Outlet</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      {/* ── Table ── */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color="#4F46E5" />
          <Text style={styles.centerText}>Fetching outlets…</Text>
        </View>
      ) : outlets.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>🏪</Text>
          <Text style={styles.emptyTitle}>No outlets yet</Text>
          <Text style={styles.centerText}>Tap "Add Outlet" to onboard your first outlet.</Text>
        </View>
      ) : (
        <View style={styles.tableContainer}>

          {/* ── Table Head ── */}
          <View style={styles.thead}>
            {/* Info col */}
            <View style={[styles.th, styles.colInfo]} />

            {/* Data cols */}
            {COLUMNS.map((col) => (
              <TouchableOpacity
                key={col.key}
                style={[styles.th, { flex: col.flex }]}
                onPress={() => handleSort(col.key)}
                activeOpacity={0.7}
              >
                <Text style={styles.thText}>{col.label}</Text>
                <Text style={styles.sortIcon}>
                  {sortKey === col.key ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
                </Text>
              </TouchableOpacity>
            ))}

            {/* Status col */}
            <View style={[styles.th, styles.colStatus]}>
              <Text style={styles.thText}>Status</Text>
            </View>

            {/* Toggle col */}
            <View style={[styles.th, styles.colToggle]}>
              <Text style={styles.thText}>Active</Text>
            </View>

            {/* Actions col */}
            <View style={[styles.th, styles.colActions]}>
              <Text style={styles.thText}>Actions</Text>
            </View>
          </View>

          {/* ── Table Body ── */}
          <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              nestedScrollEnabled={true}   // ✅ IMPORTANT
            >
            {sorted.map((item: any, idx: number) => (
              <View
                key={item.client_id}
                style={[styles.tr, idx % 2 === 0 ? styles.trEven : styles.trOdd]}
              >
                {/* Info icon */}
                <TouchableOpacity
                  style={[styles.td, styles.colInfo]}
                  onPress={() => openInfo(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.infoIconWrap}>
                    <Text style={styles.infoIconText}>i</Text>
                  </View>
                </TouchableOpacity>

                {/* Data cells */}
                {COLUMNS.map((col) => (
                  <View key={col.key} style={[styles.td, { flex: col.flex }]}>
                    {col.key === "restaurant_brand_name" ? (
                      <View style={styles.nameCell}>
                        <Text style={styles.brandName} numberOfLines={1}>
                          {item[col.key] || "—"}
                        </Text>
                        {item.is_parent && (
                          <View style={styles.mainBadge}>
                            <Text style={styles.mainBadgeText}>Main</Text>
                          </View>
                        )}
                      </View>
                    ) : (
                      <Text style={styles.tdText} numberOfLines={1}>
                        {item[col.key] || "—"}
                      </Text>
                    )}
                  </View>
                ))}

                {/* Status badge column */}
                <View style={[styles.td, styles.colStatus, styles.statusCell]}>
                  <StatusBadge isActive={item.is_active} />
                </View>

                {/* Active / Inactive Toggle column */}
                <View style={[styles.td, styles.colToggle, styles.toggleCell]}>
                  {togglingId === item.client_id ? (
                    <ActivityIndicator size="small" color="#4F46E5" />
                  ) : (
                    <Switch
                      value={item.is_active}
                      onValueChange={() => toggleStatusFromList(item)}
                      trackColor={{ false: "#E5E7EB", true: "#818CF8" }}
                      thumbColor={item.is_active ? "#4F46E5" : "#94A3B8"}
                      ios_backgroundColor="#E5E7EB"
                      disabled={item.is_parent}
                    />
                  )}
                </View>

                {/* Actions column */}
                <View style={[styles.td, styles.colActions, styles.actionsRow]}>
                  {/* Edit */}
                  <TouchableOpacity
                    style={styles.editIconBtn}
                    onPress={() => handleEdit(item)}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.editIconText}>✎</Text>
                  </TouchableOpacity>

                  {/* Delete */}
                  {!item.is_parent ? (
                    <TouchableOpacity
                      style={styles.deleteIconBtn}
                      onPress={() => handleDelete(item)}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.deleteIconText}>🗑</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.deleteIconPlaceholder} />
                  )}
                </View>
              </View>
            ))}
          </ScrollView>

        </View>
      )}

    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F0F4FA" },

  /* ── Header ── */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8EDF5",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  headerMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 6,
  },
  headerSub: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "500",
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
  },
  limitText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  limitReached: { color: "#DC2626", fontWeight: "700" },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#4F46E5",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addBtnDisabled: { backgroundColor: "#9CA3AF", shadowOpacity: 0, elevation: 0 },
  addBtnPlus: { color: "#FFFFFF", fontSize: 16, fontWeight: "800", lineHeight: 18 },
  addBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13, letterSpacing: 0.2 },

  divider: { height: 1, backgroundColor: "#E2E8F0" },

  /* ── Empty / Loading ── */
  center:     { flex: 1, alignItems: "center", paddingTop: 80, gap: 10 },
  centerText: { fontSize: 14, color: "#94A3B8", textAlign: "center", lineHeight: 20 },
  emptyIcon:  { fontSize: 48, marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: "#0F172A" },

  /* ── Table Container ── */
  tableContainer: {
    flex: 1,
    overflow: "hidden", 
    backgroundColor: "#FFFFFF",
    margin: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DDE3EE",
    shadowColor: "#1E3A5F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  /* ── Table Head ── */
  thead: {
    flexDirection: "row",
    backgroundColor: "#F1F5FD",
    borderBottomWidth: 2,
    borderBottomColor: "#DDE3EE",
  },
  th: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  thText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#4F6484",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  sortIcon: { fontSize: 9, color: "#A0AABF", marginLeft: 2 },

  /* ── Table Rows ── */
  tr: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F7",
    minHeight: 56,
  },
  trEven: { backgroundColor: "#FFFFFF" },
  trOdd:  { backgroundColor: "#F8FAFD" },

  td:     { paddingVertical: 14, paddingHorizontal: 12, justifyContent: "center" },
  tdText: { fontSize: 13, color: "#334155", fontWeight: "500" },

  /* ── Fixed columns ── */
  colInfo:    { width: 48 },
  colStatus:  { width: 110 },
  colToggle:  { width: 90 },
  colActions: { width: 110 },

  /* ── Info icon ── */
  infoIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: "#818CF8",
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  infoIconText: {
    fontSize: 13,
    color: "#4F46E5",
    fontWeight: "800",
    fontStyle: "italic",
    lineHeight: 16,
    marginTop: -1,
  },

  /* ── Name cell ── */
  nameCell: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  brandName: { fontSize: 13, fontWeight: "700", color: "#0F172A", flexShrink: 1 },
  mainBadge: {
    backgroundColor: "#EEF2FF",
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  mainBadgeText: { fontSize: 10, color: "#4F46E5", fontWeight: "700", letterSpacing: 0.2 },

  /* ── Status cell ── */
  statusCell: {
    alignItems: "flex-start",
    justifyContent: "center",
  },

  /* ── Toggle cell ── */
  toggleCell: {
    alignItems: "center",
    justifyContent: "center",
  },

  /* ── Actions row ── */
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 4,
  },

  /* Edit icon button */
  editIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    alignItems: "center",
    justifyContent: "center",
  },
  editIconText: {
    fontSize: 15,
    color: "#2563EB",
    lineHeight: 18,
  },

  /* Delete icon button */
  deleteIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#FFF5F5",
    borderWidth: 1,
    borderColor: "#FED7D7",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteIconText: {
    fontSize: 13,
  },

  /* Invisible placeholder for parent rows (no delete) */
  deleteIconPlaceholder: {
    width: 32,
    height: 32,
  },
});