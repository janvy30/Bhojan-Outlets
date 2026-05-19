import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Switch,
  Modal,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useOutlets } from "../../hooks/useOutlets";
import { useOutlet } from "../../context/OutletContext";
import api from "../../services/api";
import { router } from "../../navigation/router";
import Svg, { Path, Circle } from "react-native-svg";

function InfoIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke="#4F46E5" strokeWidth="2" />
      <Path d="M12 11v5" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" />
      <Circle cx="12" cy="7.5" r="1" fill="#4F46E5" />
    </Svg>
  );
}

function EditIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

function DeleteIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
        stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Column definitions ───────────────────────────────────────────────────────

type ColumnKey =
  | "restaurant_brand_name"
  | "legal_business_name"
  | "city"
  | "mobile_primary"
  | "email_primary"
  | "is_active";

type Column = { key: ColumnKey; label: string; flex: number; width: number };

const COLUMNS: Column[] = [
  { key: "restaurant_brand_name", label: "Restaurant", flex: 2,   width: 180 },
  { key: "legal_business_name",   label: "Legal Name", flex: 1.8, width: 160 },
  { key: "city",                  label: "City",       flex: 1,   width: 110 },
  { key: "mobile_primary",        label: "Phone",      flex: 1.4, width: 130 },
  { key: "email_primary",         label: "Email",      flex: 2,   width: 190 },
];

const COL_INFO    = 48;
const COL_STATUS  = 110;
const COL_TOGGLE  = 90;
const COL_ACTIONS = 110;

// Breakpoints
const TABLET_MIN   = 768;
const DESKTOP_MIN  = 1280;


const isMainBusinessOutlet = (item: any) =>
  item.entity_type === "BUSINESS" &&
  item.is_main_business_outlet === true;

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
    flexDirection: "row", alignItems: "center", gap: 5,
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4, alignSelf: "flex-start",
  },
  activeBadge:   { backgroundColor: "#DCFCE7" },
  inactiveBadge: { backgroundColor: "#FEE2E2" },
  dot:  { width: 6, height: 6, borderRadius: 3 },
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
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onDismiss}>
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
                  pressed                     && popupStyles.btnPressed,
                ]}
                onPress={() => { onDismiss(); btn.onPress?.(); }}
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
    flex: 1, backgroundColor: "rgba(15,23,42,0.45)",
    alignItems: "center", justifyContent: "center", padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF", borderRadius: 20, padding: 28,
    width: "100%", maxWidth: 380, alignItems: "center",
    shadowColor: "#0F172A", shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18, shadowRadius: 24, elevation: 20,
  },
  icon:    { fontSize: 44, marginBottom: 12 },
  title: {
    fontSize: 18, fontWeight: "800", color: "#0F172A",
    textAlign: "center", marginBottom: 8, letterSpacing: -0.2,
  },
  message: {
    fontSize: 14, color: "#64748B", textAlign: "center",
    lineHeight: 21, marginBottom: 24,
  },
  btnRow:         { flexDirection: "row", gap: 10, width: "100%" },
  btn:            { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  btnPrimary:     { backgroundColor: "#4F46E5" },
  btnCancel:      { backgroundColor: "#F1F5F9", borderWidth: 1, borderColor: "#E2E8F0" },
  btnDestructive: { backgroundColor: "#EF4444" },
  btnPressed:     { opacity: 0.82 },
  btnText:            { fontSize: 14, fontWeight: "700", color: "#FFFFFF", letterSpacing: 0.2 },
  btnTextCancel:      { color: "#475569" },
  btnTextDestructive: { color: "#FFFFFF" },
});

// ─── Mobile Outlet Card ───────────────────────────────────────────────────────

function OutletCard({
  item,
  togglingId,
  onInfo,
  onEdit,
  onDelete,
  onToggle,
}: {
  item: any;
  togglingId: string | null;
  onInfo: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <View style={cardStyles.card}>
      {/* Top row: name + badges */}
      <View style={cardStyles.topRow}>
        <View style={cardStyles.nameWrap}>
          <Text style={cardStyles.brandName} numberOfLines={1}>
            {item.restaurant_brand_name || "—"}
          </Text>
          {isMainBusinessOutlet(item) && (
              <View style={cardStyles.mainBadge}>
              <Text style={cardStyles.mainBadgeText}>Main</Text>
            </View>
          )}
        </View>
        <StatusBadge isActive={item.is_active} />
      </View>

      {/* Info rows */}
      <View style={cardStyles.infoGrid}>
        {item.legal_business_name ? (
          <View style={cardStyles.infoRow}>
            <Text style={cardStyles.infoLabel}>Legal Name</Text>
            <Text style={cardStyles.infoValue} numberOfLines={1}>{item.legal_business_name}</Text>
          </View>
        ) : null}
        {item.city ? (
          <View style={cardStyles.infoRow}>
            <Text style={cardStyles.infoLabel}>City</Text>
            <Text style={cardStyles.infoValue}>{item.city}</Text>
          </View>
        ) : null}
        {item.mobile_primary ? (
          <View style={cardStyles.infoRow}>
            <Text style={cardStyles.infoLabel}>Phone</Text>
            <Text style={cardStyles.infoValue}>{item.mobile_primary}</Text>
          </View>
        ) : null}
        {item.email_primary ? (
          <View style={cardStyles.infoRow}>
            <Text style={cardStyles.infoLabel}>Email</Text>
            <Text style={cardStyles.infoValue} numberOfLines={1}>{item.email_primary}</Text>
          </View>
        ) : null}
      </View>

      {/* Divider */}
      <View style={cardStyles.divider} />

      {/* Bottom row: toggle + actions */}
      <View style={cardStyles.bottomRow}>
        <View style={cardStyles.toggleWrap}>
          {togglingId === item.client_id ? (
            <ActivityIndicator size="small" color="#4F46E5" />
          ) : (
            <Switch
              value={item.is_active}
              onValueChange={onToggle}
              trackColor={{ false: "#E5E7EB", true: "#818CF8" }}
              thumbColor={item.is_active ? "#4F46E5" : "#94A3B8"}
              ios_backgroundColor="#E5E7EB"
              disabled={isMainBusinessOutlet(item)}
            />
          )}
          <Text style={cardStyles.toggleLabel}>
            {item.is_active ? "Active" : "Inactive"}
          </Text>
        </View>

        <View style={cardStyles.actionBtns}>
         <TouchableOpacity style={cardStyles.infoBtn} onPress={onInfo} activeOpacity={0.75}>
  <InfoIcon />
</TouchableOpacity>
<TouchableOpacity style={cardStyles.editBtn} onPress={onEdit} activeOpacity={0.75}>
  <EditIcon />
</TouchableOpacity>
{!item.is_parent && (
  <TouchableOpacity style={cardStyles.deleteBtn} onPress={onDelete} activeOpacity={0.75}>
    <DeleteIcon />
  </TouchableOpacity>
)}
        </View>
      </View>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 10,
    shadowColor: "#1E3A5F",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 8,
  },
  nameWrap: {
    flexDirection: "row", alignItems: "center", gap: 6, flex: 1,
  },
  brandName: {
    fontSize: 15, fontWeight: "800", color: "#0F172A", flexShrink: 1,
  },
  mainBadge: {
    backgroundColor: "#EEF2FF", borderRadius: 5,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: "#C7D2FE",
  },
  mainBadgeText: { fontSize: 10, color: "#4F46E5", fontWeight: "700", letterSpacing: 0.2 },

  infoGrid: { gap: 5, marginBottom: 2 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  infoLabel: {
    fontSize: 11, fontWeight: "700", color: "#94A3B8",
    textTransform: "uppercase", letterSpacing: 0.4, width: 76,
  },
  infoValue: { fontSize: 13, color: "#334155", fontWeight: "500", flex: 1 },

  divider: { height: 1, backgroundColor: "#F1F5F9", marginVertical: 12 },

  bottomRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  toggleWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  toggleLabel: { fontSize: 12, color: "#64748B", fontWeight: "600" },

  actionBtns: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#EEF2FF", borderWidth: 1, borderColor: "#C7D2FE",
    alignItems: "center", justifyContent: "center",
  },
  infoBtnText: {
    fontSize: 13, color: "#4F46E5", fontWeight: "800",
    fontStyle: "italic", lineHeight: 16, marginTop: -1,
  },
  editBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    alignItems: "center", justifyContent: "center",
  },
  editBtnText: { fontSize: 15, color: "#2563EB", lineHeight: 18 },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#FFF5F5", borderWidth: 1, borderColor: "#FED7D7",
    alignItems: "center", justifyContent: "center",
  },
  deleteBtnText: { fontSize: 13 },
});

// ─── Tablet Outlet Card ───────────────────────────────────────────────────────

function TabletOutletCard({
  item,
  togglingId,
  onInfo,
  onEdit,
  onDelete,
  onToggle,
}: {
  item: any;
  togglingId: string | null;
  onInfo: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <View style={tabletCardStyles.card}>

      {/* Header: brand name + status badge */}
      <View style={tabletCardStyles.header}>
        <View style={tabletCardStyles.nameWrap}>
          <Text style={tabletCardStyles.brandName} numberOfLines={1}>
            {item.restaurant_brand_name || "—"}
          </Text>
          {item.is_parent && (
            <View style={tabletCardStyles.mainBadge}>
              <Text style={tabletCardStyles.mainBadgeText}>Main</Text>
            </View>
          )}
        </View>
        <StatusBadge isActive={item.is_active} />
      </View>

      <View style={tabletCardStyles.divider} />

      {/* Detail grid: 2 columns */}
      <View style={tabletCardStyles.detailGrid}>

        {item.legal_business_name ? (
          <View style={tabletCardStyles.detailItem}>
            <Text style={tabletCardStyles.detailIcon}>🏢</Text>
            <View style={{ flex: 1 }}>
              <Text style={tabletCardStyles.detailLabel}>Legal Name</Text>
              <Text style={tabletCardStyles.detailValue} numberOfLines={1}>
                {item.legal_business_name}
              </Text>
            </View>
          </View>
        ) : null}

        {item.city ? (
          <View style={tabletCardStyles.detailItem}>
            <Text style={tabletCardStyles.detailIcon}>📍</Text>
            <View style={{ flex: 1 }}>
              <Text style={tabletCardStyles.detailLabel}>City</Text>
              <Text style={tabletCardStyles.detailValue}>{item.city}</Text>
            </View>
          </View>
        ) : null}

        {item.mobile_primary ? (
          <View style={tabletCardStyles.detailItem}>
            <Text style={tabletCardStyles.detailIcon}>📞</Text>
            <View style={{ flex: 1 }}>
              <Text style={tabletCardStyles.detailLabel}>Phone</Text>
              <Text style={tabletCardStyles.detailValue}>{item.mobile_primary}</Text>
            </View>
          </View>
        ) : null}

        {item.email_primary ? (
          <View style={[tabletCardStyles.detailItem, tabletCardStyles.detailFullWidth]}>
            <Text style={tabletCardStyles.detailIcon}>✉️</Text>
            <View style={{ flex: 1 }}>
              <Text style={tabletCardStyles.detailLabel}>Email</Text>
              <Text style={tabletCardStyles.detailValue} numberOfLines={1}>
                {item.email_primary}
              </Text>
            </View>
          </View>
        ) : null}

      </View>

      {/* Footer: toggle + actions */}
      <View style={tabletCardStyles.divider} />
      <View style={tabletCardStyles.footer}>

        <View style={tabletCardStyles.toggleWrap}>
          {togglingId === item.client_id ? (
            <ActivityIndicator size="small" color="#4F46E5" />
          ) : (
            <Switch
              value={item.is_active}
              onValueChange={onToggle}
              trackColor={{ false: "#E5E7EB", true: "#818CF8" }}
              thumbColor={item.is_active ? "#4F46E5" : "#94A3B8"}
              ios_backgroundColor="#E5E7EB"
              disabled={item.is_parent}
            />
          )}
          <Text style={tabletCardStyles.toggleLabel}>
            {item.is_active ? "Active" : "Inactive"}
          </Text>
        </View>

        <View style={tabletCardStyles.actionBtns}>
          <TouchableOpacity style={tabletCardStyles.infoBtn} onPress={onInfo} activeOpacity={0.75}>
  <InfoIcon />
</TouchableOpacity>
<TouchableOpacity style={tabletCardStyles.editBtn} onPress={onEdit} activeOpacity={0.75}>
  <EditIcon />
</TouchableOpacity>
{!item.is_parent && (
  <TouchableOpacity style={tabletCardStyles.deleteBtn} onPress={onDelete} activeOpacity={0.75}>
    <DeleteIcon />
  </TouchableOpacity>
)}
        </View>

      </View>
    </View>
  );
}

const tabletCardStyles = StyleSheet.create({
  card: {
    flexBasis: "47%",
    flexGrow: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#1E3A5F",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 8,
  },
  nameWrap: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  brandName: { fontSize: 15, fontWeight: "800", color: "#0F172A", flexShrink: 1 },
  mainBadge: {
    backgroundColor: "#EEF2FF", borderRadius: 5,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: "#C7D2FE",
  },
  mainBadgeText: { fontSize: 10, color: "#4F46E5", fontWeight: "700", letterSpacing: 0.2 },

  divider: { height: 1, backgroundColor: "#F3F4F6", marginHorizontal: 16 },

  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    width: "45%",
    flexGrow: 1,
  },
  detailFullWidth: {
    width: "100%",
    flexBasis: "100%",
  },
  detailIcon: { fontSize: 14, marginTop: 1 },
  detailLabel: {
    fontSize: 11, color: "#9CA3AF", fontWeight: "500", marginBottom: 2,
  },
  detailValue: { fontSize: 13, color: "#111827", fontWeight: "500" },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  toggleWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  toggleLabel: { fontSize: 12, color: "#64748B", fontWeight: "600" },
  actionBtns: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#EEF2FF", borderWidth: 1, borderColor: "#C7D2FE",
    alignItems: "center", justifyContent: "center",
  },
  infoBtnText: {
    fontSize: 13, color: "#4F46E5", fontWeight: "800",
    fontStyle: "italic", lineHeight: 16, marginTop: -1,
  },
  editBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    alignItems: "center", justifyContent: "center",
  },
  editBtnText: { fontSize: 15, color: "#2563EB", lineHeight: 18 },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#FFF5F5", borderWidth: 1, borderColor: "#FED7D7",
    alignItems: "center", justifyContent: "center",
  },
  deleteBtnText: { fontSize: 13 },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function OutletsScreen() {
  const { outlets, loading, refresh } = useOutlets();
  const { width: screenWidth } = useWindowDimensions();

  const isTablet  = screenWidth >= TABLET_MIN  && screenWidth < DESKTOP_MIN;
  const isDesktop = screenWidth >= DESKTOP_MIN;
  const isMobile  = screenWidth < TABLET_MIN;

  useFocusEffect(
    React.useCallback(() => { refresh(); }, []) // eslint-disable-line react-hooks/exhaustive-deps
  );

  const { selectedOutlet } = useOutlet();
  const prevOutletRef = React.useRef(selectedOutlet?.client_id);
  React.useEffect(() => {
    if (
      prevOutletRef.current !== undefined &&
      prevOutletRef.current !== selectedOutlet?.client_id
    ) { refresh(); }
    prevOutletRef.current = selectedOutlet?.client_id;
  }, [selectedOutlet?.client_id]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalOutlets = outlets.length;

  const [popup, setPopup] = React.useState<{
    visible: boolean; icon?: string; title: string;
    message: string; buttons: PopupButton[];
  }>({ visible: false, title: "", message: "", buttons: [] });

  const showPopup    = (cfg: Omit<typeof popup, "visible">) => setPopup({ ...cfg, visible: true });
  const dismissPopup = () => setPopup((p) => ({ ...p, visible: false }));

  const [planInfo, setPlanInfo] = React.useState<{
    outlets_allowed: number; current_outlets: number;
    is_limit_reached: boolean; plan_name: string;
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
      } catch (_) { /* Non-fatal */ }
    };
    fetchPlan();
  }, [outlets]);

  const isLimitReached =
    planInfo?.is_limit_reached === true ||
    (planInfo !== null &&
      outlets.filter(
        (o: any) =>
          o.entity_type === "OUTLET" ||
          (
            o.entity_type === "BUSINESS" &&
            o.is_main_business_outlet === true
          )
      ).length
      >= planInfo.outlets_allowed);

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

  // ── Toggle Active / Inactive ───────────────────────────────────────────────
  const toggleStatusFromList = (item: any) => {
    if (isMainBusinessOutlet(item)) {
      showPopup({
        icon: "🔒", title: "Not Allowed",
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
                icon: willBeActive ? "✅" : "⛔",
                title: "Status Updated",
                message: `"${item.restaurant_brand_name}" is now ${willBeActive ? "Active" : "Inactive"}.`,
                buttons: [{ text: "OK", style: "default" }],
              });
            } catch (err: any) {
              showPopup({
                icon: "❌", title: "Status Update Failed",
                message: err?.response?.data?.message || err?.message || "Failed to update outlet status.",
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

  // ── Open Info ──────────────────────────────────────────────────────────────
  const openInfo = async (item: any) => {
    let outletData = item;
    try {
      const res = await api.get(`/clients/children/${item.client_id}`);
      const fresh = res.data?.data || res.data;
      if (fresh?.client_id) outletData = fresh;
    } catch (_) { /* Non-fatal */ }
    router.push({ pathname: "/client/outlet-onboarding", params: { client: { ...outletData, max_outlets_allowed: planInfo?.outlets_allowed ?? outletData.max_outlets_allowed }, viewOnly: true } });
  };

  // ── Edit ───────────────────────────────────────────────────────────────────
  const handleEdit = (client: any) => {
    showPopup({
      icon: "", title: "Edit Outlet",
      message: `You are about to edit "${client.restaurant_brand_name}". Any changes will be saved upon submission.`,
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue", style: "default",
          onPress: () => router.push({ pathname: "/client/outlet-onboarding", params: { client: { ...client, max_outlets_allowed: planInfo?.outlets_allowed ?? client.max_outlets_allowed }, viewOnly: false } }),
        },
      ],
    });
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = (client: any) => {
    if (client.is_parent) {
      showPopup({
        icon: "🔒", title: "Cannot Delete",
        message: "The main branch outlet cannot be deleted.",
        buttons: [{ text: "OK", style: "default" }],
      });
      return;
    }
    showPopup({
      icon: "🗑️", title: "Delete Outlet?",
      message: `Are you sure you want to delete "${client.restaurant_brand_name}"? This action will deactivate the outlet and cannot be undone.`,
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete", style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/clients/children/${client.client_id}`);
              refresh();
              showPopup({
                icon: "✅", title: "Outlet Deleted",
                message: `"${client.restaurant_brand_name}" has been removed successfully.`,
                buttons: [{ text: "OK", style: "default" }],
              });
            } catch (error: any) {
              showPopup({
                icon: "❌", title: "Delete Failed",
                message: error?.response?.data?.message || "Failed to delete outlet. Please try again.",
                buttons: [{ text: "OK", style: "default" }],
              });
            }
          },
        },
      ],
    });
  };

  // ── Add Outlet ─────────────────────────────────────────────────────────────
  const handleAddOutlet = () => {
    if (isLimitReached) {
      showPopup({
        icon: "🚫", title: "Outlet Limit Reached",
        message: planInfo
          ? `Your plan "${planInfo.plan_name}" allows ${planInfo.outlets_allowed} outlet(s). Please upgrade your plan.`
          : "You have reached the outlet limit. Please upgrade your plan.",
        buttons: [{ text: "OK", style: "default" }],
      });
      return;
    }
    router.push("/client/outlet-onboarding");
  };

  // ── Column style helpers ───────────────────────────────────────────────────
  const colStyle = (col: Column) =>
    isDesktop ? { flex: col.flex } : { width: col.width };

  // ── Table Head (desktop only) ─────────────────────────────────────────────
  const renderTableHead = () => (
    <View style={styles.thead}>
      <View style={[styles.th, { width: COL_INFO }]} />
      {COLUMNS.map((col) => (
        <TouchableOpacity
          key={col.key}
          style={[styles.th, colStyle(col)]}
          onPress={() => handleSort(col.key)}
          activeOpacity={0.7}
        >
          <Text style={styles.thText}>{col.label}</Text>
          <Text style={styles.sortIcon}>
            {sortKey === col.key ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
          </Text>
        </TouchableOpacity>
      ))}
      <View style={[styles.th, { width: COL_STATUS }]}>
        <Text style={styles.thText}>Status</Text>
      </View>
      <View style={[styles.th, { width: COL_TOGGLE }]}>
        <Text style={styles.thText}>Active</Text>
      </View>
      <View style={[styles.th, { width: COL_ACTIONS }]}>
        <Text style={styles.thText}>Actions</Text>
      </View>
    </View>
  );

  // ── Table Row (desktop only) ──────────────────────────────────────────────
  const renderRow = (item: any, idx: number) => (
    <View
      key={item.client_id}
      style={[styles.tr, idx % 2 === 0 ? styles.trEven : styles.trOdd]}
    >
      <TouchableOpacity
        style={[styles.td, { width: COL_INFO }]}
        onPress={() => openInfo(item)}
        activeOpacity={0.7}
      >
       <View style={styles.infoIconWrap}>
  <InfoIcon />
</View>
      </TouchableOpacity>

      {COLUMNS.map((col) => (
        <View key={col.key} style={[styles.td, colStyle(col)]}>
          {col.key === "restaurant_brand_name" ? (
            <View style={styles.nameCell}>
              <Text style={styles.brandName} numberOfLines={1}>{item[col.key] || "—"}</Text>
              {item.is_parent && (
                <View style={styles.mainBadge}>
                  <Text style={styles.mainBadgeText}>Main</Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.tdText} numberOfLines={1}>{item[col.key] || "—"}</Text>
          )}
        </View>
      ))}

      <View style={[styles.td, { width: COL_STATUS }, styles.statusCell]}>
        <StatusBadge isActive={item.is_active} />
      </View>

      <View style={[styles.td, { width: COL_TOGGLE }, styles.toggleCell]}>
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

      <View style={[styles.td, { width: COL_ACTIONS }, styles.actionsRow]}>
        <TouchableOpacity style={styles.editIconBtn} onPress={() => handleEdit(item)} activeOpacity={0.75}>
  <EditIcon />
</TouchableOpacity>
{!item.is_parent ? (
  <TouchableOpacity style={styles.deleteIconBtn} onPress={() => handleDelete(item)} activeOpacity={0.75}>
    <DeleteIcon />
  </TouchableOpacity>
        ) : (
          <View style={styles.deleteIconPlaceholder} />
        )}
      </View>
    </View>
  );

  // ─── RENDER ───────────────────────────────────────────────────────────────
  return (
    <View style={styles.screen}>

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
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Outlets</Text>
          <View style={styles.headerMetaRow}>
            {loading ? (
              <Text style={styles.headerSub}>Loading…</Text>
            ) : planInfo ? (
              <>
                <Text style={styles.headerSub}>
                  {outlets.length} of {planInfo.outlets_allowed} outlets registered
                </Text>
                {outlets.length < planInfo.outlets_allowed && (
                  <>
                    <View style={styles.metaDot} />
                    <Text style={styles.limitText}>
                      {planInfo.outlets_allowed - outlets.length} left
                    </Text>
                  </>
                )}
              </>
            ) : (
              <Text style={styles.headerSub}>
                {`${totalOutlets} outlet${totalOutlets !== 1 ? "s" : ""} registered`}
              </Text>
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

      {/* ── Content ── */}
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
      ) : isDesktop ? (
        /* ── Desktop → Table layout (unchanged) ── */
        <View style={styles.tableContainer}>
          {renderTableHead()}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            nestedScrollEnabled={true}
          >
            {sorted.map((item: any, idx: number) => renderRow(item, idx))}
          </ScrollView>
        </View>
      ) : isTablet ? (
        /* ── Tablet → 2-column card grid ── */
        <ScrollView
          style={styles.cardScroll}
          contentContainerStyle={styles.tabletGridContent}
          showsVerticalScrollIndicator={false}
        >
          {sorted.map((item: any) => (
            <TabletOutletCard
              key={item.client_id}
              item={item}
              togglingId={togglingId}
              onInfo={() => openInfo(item)}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
              onToggle={() => toggleStatusFromList(item)}
            />
          ))}
        </ScrollView>
      ) : (
        /* ── Mobile → Card list (unchanged) ── */
        <ScrollView
          style={styles.cardScroll}
          contentContainerStyle={styles.cardScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {sorted.map((item: any) => (
            <OutletCard
              key={item.client_id}
              item={item}
              togglingId={togglingId}
              onInfo={() => openInfo(item)}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
              onToggle={() => toggleStatusFromList(item)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F0F4FA" },

  /* ── Header ── */
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
    backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E8EDF5",
    flexWrap: "wrap", gap: 10,
  },
  headerLeft:    { flexShrink: 1 },
  headerTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A", letterSpacing: -0.4 },
  headerMetaRow: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 6, flexWrap: "wrap" },
  headerSub:    { fontSize: 12, color: "#94A3B8", fontWeight: "500" },
  metaDot:      { width: 3, height: 3, borderRadius: 2, backgroundColor: "#CBD5E1" },
  limitText:    { fontSize: 12, color: "#64748B", fontWeight: "500" },

  addBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "#4F46E5", paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 10, shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  addBtnDisabled: { backgroundColor: "#9CA3AF", shadowOpacity: 0, elevation: 0 },
  addBtnPlus:     { color: "#FFFFFF", fontSize: 16, fontWeight: "800", lineHeight: 18 },
  addBtnText:     { color: "#FFFFFF", fontWeight: "700", fontSize: 13, letterSpacing: 0.2 },

  divider: { height: 1, backgroundColor: "#E2E8F0" },

  /* ── Empty / Loading ── */
  center:     { flex: 1, alignItems: "center", paddingTop: 80, gap: 10 },
  centerText: { fontSize: 14, color: "#94A3B8", textAlign: "center", lineHeight: 20 },
  emptyIcon:  { fontSize: 48, marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: "#0F172A" },

  /* ── Scroll containers ── */
  cardScroll: { flex: 1 },
  cardScrollContent: { padding: 14, paddingBottom: 24 },
  tabletGridContent: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    padding: 16,
    paddingBottom: 32,
  },

  /* ── Table Container (desktop only) ── */
  tableContainer: {
    flex: 1, overflow: "hidden", backgroundColor: "#FFFFFF",
    margin: 16, borderRadius: 16, borderWidth: 1, borderColor: "#DDE3EE",
    shadowColor: "#1E3A5F", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },

  /* ── Table Head ── */
  thead: {
    flexDirection: "row", backgroundColor: "#F1F5FD",
    borderBottomWidth: 2, borderBottomColor: "#DDE3EE",
  },
  th: { paddingVertical: 13, paddingHorizontal: 12, flexDirection: "row", alignItems: "center" },
  thText: { fontSize: 11, fontWeight: "800", color: "#4F6484", textTransform: "uppercase", letterSpacing: 0.6 },
  sortIcon: { fontSize: 9, color: "#A0AABF", marginLeft: 2 },

  /* ── Table Rows ── */
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#EDF0F7", minHeight: 56 },
  trEven: { backgroundColor: "#FFFFFF" },
  trOdd:  { backgroundColor: "#F8FAFD" },
  td:     { paddingVertical: 14, paddingHorizontal: 12, justifyContent: "center" },
  tdText: { fontSize: 13, color: "#334155", fontWeight: "500" },

  infoIconWrap: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 1.5,
    borderColor: "#818CF8", backgroundColor: "#EEF2FF",
    alignItems: "center", justifyContent: "center",
  },
  infoIconText: {
    fontSize: 13, color: "#4F46E5", fontWeight: "800",
    fontStyle: "italic", lineHeight: 16, marginTop: -1,
  },

  nameCell:      { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  brandName:     { fontSize: 13, fontWeight: "700", color: "#0F172A", flexShrink: 1 },
  mainBadge: {
    backgroundColor: "#EEF2FF", borderRadius: 5,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: "#C7D2FE",
  },
  mainBadgeText: { fontSize: 10, color: "#4F46E5", fontWeight: "700", letterSpacing: 0.2 },

  statusCell:  { alignItems: "flex-start", justifyContent: "center" },
  toggleCell:  { alignItems: "center", justifyContent: "center" },
  actionsRow:  { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4 },

  editIconBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    alignItems: "center", justifyContent: "center",
  },
  editIconText: { fontSize: 15, color: "#2563EB", lineHeight: 18 },

  deleteIconBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: "#FFF5F5", borderWidth: 1, borderColor: "#FED7D7",
    alignItems: "center", justifyContent: "center",
  },
  deleteIconText: { fontSize: 13 },
  deleteIconPlaceholder: { width: 32, height: 32 },
});