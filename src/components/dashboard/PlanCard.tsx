import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  useWindowDimensions,
  Modal,
} from "react-native";
import { useRef, useState } from "react";
import Svg, { Path, Circle, Rect, Line, Polyline } from "react-native-svg";

/* ─────────────────────────────────────────────
   PRICE FORMATTER
   Rounds decimals, adds Indian-style comma formatting (1,99,999)
───────────────────────────────────────────── */
const formatPrice = (value: number | string): string => {
  const num = Math.round(Number(value));
  const str = String(num);
  if (str.length <= 3) return str;
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3);
  const withCommas = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${withCommas},${last3}`;
};


/* ─────────────────────────────────────────────
   SVG ICONS
───────────────────────────────────────────── */
const CheckIcon = ({ size = 13, color = "#16a34a" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M5 13l4 4L19 7" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const SparkleIcon = ({ size = 13, color = "#fff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
  </Svg>
);

const SelectedIcon = ({ size = 14, color = "#fff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" fill={color} opacity={0.2} />
    <Path d="M7 12l4 4 6-7" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const TrashIcon = ({ size = 13, color = "#fff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 6h18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M8 6V4h8v2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M19 6l-1 14H6L5 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M10 11v6M14 11v6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
const LockIcon = ({ size = 13, color = "#fff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Svg>
);

const UserIcon = ({ color = "#64748b" }: { color?: string }) => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <Circle cx="12" cy="7" r="4" />
  </Svg>
);

const DeviceIcon = ({ color = "#64748b" }: { color?: string }) => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
    <Line x1="12" y1="18" x2="12.01" y2="18" />
  </Svg>
);

const OutletIcon = ({ color = "#64748b" }: { color?: string }) => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <Polyline points="9 22 9 12 15 12 15 22" />
  </Svg>
);

/* ── Per-module feature icons ── */
const FeatureIcon = ({ module, color }: { module: string; color: string }) => {
  const lower = module.toLowerCase();

  if (lower.includes("order")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <Rect x="9" y="3" width="6" height="4" rx="2" />
      <Path d="M9 12h6M9 16h4" />
    </Svg>
  );

  if (lower.includes("billing") || lower.includes("payment")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="2" y="5" width="20" height="14" rx="2" />
      <Path d="M2 10h20" />
    </Svg>
  );

  if (lower.includes("kitchen")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18 8h1a4 4 0 0 1 0 8h-1" />
      <Path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
      <Line x1="6" y1="1" x2="6" y2="4" />
      <Line x1="10" y1="1" x2="10" y2="4" />
      <Line x1="14" y1="1" x2="14" y2="4" />
    </Svg>
  );

  if (lower.includes("inventory")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <Polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <Line x1="12" y1="22.08" x2="12" y2="12" />
    </Svg>
  );

  if (lower.includes("user") || lower.includes("access")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="9" cy="7" r="4" />
      <Path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  );

  if (lower.includes("analytic") || lower.includes("monitor")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Line x1="18" y1="20" x2="18" y2="10" />
      <Line x1="12" y1="20" x2="12" y2="4" />
      <Line x1="6" y1="20" x2="6" y2="14" />
    </Svg>
  );

  if (lower.includes("integr") || lower.includes("util")) return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="12" r="3" />
      <Path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
    </Svg>
  );

  // Default checkmark
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M5 13l4 4L19 7" />
    </Svg>
  );
};

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function PlanCard({
  plan,
  pricing,
  selectedCycle,
  isSelected = false,
  showDelete = false,
  onSelect   = () => {},
  onDelete   = () => {},
  onToggle   = () => {},
}: any) {
  const { width } = useWindowDimensions();
  const scale = useRef(new Animated.Value(1)).current;
  const [showToggleAlert, setShowToggleAlert] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const isInUse = (plan.subscriber_count ?? 0) > 0;

  const [showInUseAlert, setShowInUseAlert] = useState(false);
  const [inUseAction, setInUseAction] = useState<"toggle" | "delete">("toggle");

  const isSmallPhone = width < 360;
  const isMobile     = width < 640;
  const is2Col = width >= 640 && width < 960

  const cardWidth = isMobile ? "100%" : "31%";
  const cardMaxWidth: any = isMobile ? undefined : 420;

  const featureKeys = Object.keys(plan.actions || {});

  // Uniform accent colour for all plan tiers
  const accentColor = "#10b981";
  const accentLight = "#f0fdf4";
  const accentMid   = "#bbf7d0";

  const handlePressIn  = () =>
    Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, speed: 40 }).start();
  const handlePressOut = () =>
    Animated.spring(scale, { toValue: 1,     useNativeDriver: true, speed: 20 }).start();

  const cycleLabel: Record<string, string> = {
    monthly:      "mo",
    quarterly:    "qtr",
    "half-yearly":"6mo",
    yearly:       "yr",
  };

  return (
    <Animated.View
      style={[
        styles.card,
        { width: cardWidth, maxWidth: cardMaxWidth },
        isSelected && { borderColor: accentColor, borderWidth: 2.5 },
        { transform: [{ scale }] },
      ]}
    >
      {/* ── Main card pressable (select) ── */}
      <Pressable
        onPress={onSelect}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.pressable}
      >
        {/* Top accent strip — only when selected */}
        {isSelected && (
          <View style={[styles.accentStrip, { backgroundColor: accentColor }]} />
        )}

        {/* ── Header row: name + badge ── */}
        <View style={styles.headerRow}>
          <View style={styles.nameBlock}>
            <View style={[styles.tierDot, { backgroundColor: accentColor }]} />
            <Text style={[styles.planName, isSmallPhone && { fontSize: 14 }]}>
              {plan.plan_name}
            </Text>
          </View>

          {/* Badge — Selected only */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
  {isInUse && (
    <View style={styles.inUseBadge}>
      <Text style={styles.inUseBadgeText}>
        In Use · {plan.subscriber_count}
      </Text>
    </View>
  )}
  {isSelected && (
    <View style={[styles.badge, { backgroundColor: accentColor }]}>
      <SelectedIcon size={11} color="#fff" />
      <Text style={styles.badgeText}>Selected</Text>
    </View>
  )}
</View>
        </View>

        {/* ── Price section ── */}
        <View style={[styles.priceSection, { backgroundColor: accentLight, borderColor: accentMid }]}>
          <View style={styles.priceRow}>
            <Text style={styles.currencySymbol}>₹</Text>
            <Text style={[styles.priceValue, isSmallPhone && { fontSize: 28 }]}>
              {formatPrice(pricing.finalPrice)}
            </Text>
            <Text style={styles.priceCycle}>
              /{cycleLabel[selectedCycle] ?? selectedCycle}
            </Text>
          </View>

          {pricing.discount > 0 && (
            <View style={styles.savingsRow}>
              <Text style={styles.originalPrice}>
                ₹{formatPrice(pricing.originalPrice)}
              </Text>
              <View style={[styles.savingsBadge, { backgroundColor: accentColor }]}>
                <Text style={styles.savingsText}>Save {pricing.discount}%</Text>
              </View>
            </View>
          )}
        </View>

        {/* ── Capacity chips (users / devices / outlets) ── */}
        <View style={styles.capacityRow}>
          {plan.max_users_allowed > 0 && (
            <View style={styles.capacityChip}>
              <UserIcon color="#64748b" />
              <Text style={styles.capacityText}>
                {plan.max_users_allowed} users
              </Text>
            </View>
          )}
          {plan.max_devices_allowed > 0 && (
            <View style={styles.capacityChip}>
              <DeviceIcon color="#64748b" />
              <Text style={styles.capacityText}>
                {plan.max_devices_allowed} devices
              </Text>
            </View>
          )}
          {(plan.outlets_allowed ?? plan.max_outlets_allowed ?? 0) > 0 && (
            <View style={styles.capacityChip}>
              <OutletIcon color="#64748b" />
              <Text style={styles.capacityText}>
                {plan.outlets_allowed ?? plan.max_outlets_allowed} outlets
              </Text>
            </View>
          )}
        </View>

        {/* ── Divider ── */}
        <View style={styles.divider} />

        {/* ── Features ── */}
        <View style={styles.featuresBlock}>
          <Text style={[styles.featuresLabel, { color: accentColor }]}>
            What's included
          </Text>

          <View style={styles.featuresGrid}>
            {featureKeys.length === 0 ? (
              <View style={styles.featureItem}>
                <View style={[styles.featureIconWrap, { backgroundColor: accentLight }]}>
                  <CheckIcon size={13} color={accentColor} />
                </View>
                <Text style={styles.featureText}>Basic access</Text>
              </View>
            ) : (
              featureKeys.slice(0, 6).map((module) => (
                <View key={module} style={styles.featureItem}>
                  <View style={[styles.featureIconWrap, { backgroundColor: accentLight }]}>
                    <FeatureIcon module={module} color={accentColor} />
                  </View>
                  <Text style={styles.featureText} numberOfLines={2}>
                    {module}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
      </Pressable>

      {/* ── ACTION ROW: Toggle active / inactive + Delete ── */}
      <View style={styles.actionRow}>
        <Pressable
          onPress={() => {
  if (plan.is_active && (plan.subscriber_count ?? 0) > 0) {
    setInUseAction("toggle");
    setShowInUseAlert(true);
  } else {
    setShowToggleAlert(true);
  }
}}
          style={[
            styles.toggle,
            { backgroundColor: plan.is_active ? "#22c55e" : "#e5e7eb" },
          ]}
        >
          <View
            style={[
              styles.toggleThumb,
              { alignSelf: plan.is_active ? "flex-end" : "flex-start" },
            ]}
          />
        </Pressable>
        <Text style={styles.toggleLabel}>
          {plan.is_active ? "Active" : "Inactive"}
        </Text>

        {/* Spacer pushes delete to the far right */}
        <View style={{ flex: 1 }} />

        {/* Delete button — only when card is selected */}
        {showDelete && (
          <Pressable
            onPress={() => {
  if ((plan.subscriber_count ?? 0) > 0) {
    setInUseAction("delete");
    setShowInUseAlert(true);
  } else {
    setShowDeleteAlert(true);
  }
}}
            style={({ pressed }) => [
              styles.deleteBtn,
              pressed && styles.deleteBtnPressed,
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <TrashIcon size={13} color="#fff" />
          </Pressable>
        )}
      </View>

      {/* ── TOGGLE CONFIRMATION ALERT ── */}
      <Modal transparent animationType="fade" visible={showToggleAlert} onRequestClose={() => setShowToggleAlert(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>
              {plan.is_active ? "Deactivate Plan?" : "Activate Plan?"}
            </Text>
            <Text style={styles.alertMessage}>
              {plan.is_active
                ? `"${plan.plan_name}" will be moved to Inactive Plans.`
                : `"${plan.plan_name}" will be made active and visible to users.`}
            </Text>
            <View style={styles.alertButtons}>
              <Pressable
                style={[styles.alertBtn, styles.alertBtnCancel]}
                onPress={() => setShowToggleAlert(false)}
              >
                <Text style={styles.alertBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.alertBtn, plan.is_active ? styles.alertBtnDeactivate : styles.alertBtnActivate]}
                onPress={() => {
                  setShowToggleAlert(false);
                  onToggle(plan.plan_id);
                }}
              >
                <Text style={styles.alertBtnActionText}>
                  {plan.is_active ? "Deactivate" : "Activate"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── DELETE CONFIRMATION ALERT ── */}
      <Modal transparent animationType="fade" visible={showDeleteAlert} onRequestClose={() => setShowDeleteAlert(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>Delete Plan?</Text>
            <Text style={styles.alertMessage}>
              {`"${plan.plan_name}" will be permanently deleted. This cannot be undone.`}
            </Text>
            <View style={styles.alertButtons}>
              <Pressable
                style={[styles.alertBtn, styles.alertBtnCancel]}
                onPress={() => setShowDeleteAlert(false)}
              >
                <Text style={styles.alertBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.alertBtn, styles.alertBtnDelete]}
                onPress={() => {
                  setShowDeleteAlert(false);
                  onDelete(plan.plan_id);
                }}
              >
                <Text style={styles.alertBtnActionText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      {/* ── IN-USE WARNING ALERT (new) ── */}
      <Modal transparent animationType="fade" visible={showInUseAlert} onRequestClose={() => setShowInUseAlert(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <View style={styles.inUseAlertIcon}>
              <LockIcon size={22} color="#f59e0b" />
            </View>
            <Text style={styles.alertTitle}>
              {inUseAction === "delete" ? "Cannot Delete Plan" : "Cannot Deactivate Plan"}
            </Text>
            <Text style={styles.alertMessage}>
              <Text style={{ fontWeight: "700", color: "#0f172a" }}>
                "{plan.plan_name}"
              </Text>
              {` is currently assigned to `}
              <Text style={{ fontWeight: "700", color: "#f59e0b" }}>
                {plan.subscriber_count} active client{plan.subscriber_count !== 1 ? "s" : ""}
              </Text>
              {inUseAction === "delete"
                ? `. Please reassign or cancel those subscriptions before deleting this plan.`
                : `. Please reassign or cancel those subscriptions before deactivating this plan.`}
            </Text>
            <View style={styles.alertButtons}>
              <Pressable
                style={[styles.alertBtn, styles.alertBtnOk]}
                onPress={() => setShowInUseAlert(false)}
              >
                <Text style={styles.alertBtnActionText}>Got it</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      
    </Animated.View>
  );
  
}

/* ─────────────────────────────────────────────
   STYLES
───────────────────────────────────────────── */
const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#e8edf2",
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  pressable: {
    paddingBottom: 8,
    flex: 1,
  },

  /* Top coloured strip — selected only */
  accentStrip: {
    height: 4,
    width: "100%",
  },

  /* Header */
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
  },
  nameBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  tierDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  planName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.1,
    flexShrink: 1,
  },

  /* Badge (selected / PRO / Enterprise) */
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },

  /* Price section */
  priceSection: {
    marginHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 5,
  },
  priceValue: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -1,
    lineHeight: 40,
  },
  priceCycle: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 6,
    marginLeft: 2,
  },
  savingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  originalPrice: {
    fontSize: 12,
    color: "#94a3b8",
    textDecorationLine: "line-through",
    fontWeight: "500",
  },
  savingsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  savingsText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  /* Capacity chips */
  capacityRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 18,
    marginBottom: 14,
    flexWrap: "wrap",
  },
  capacityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  capacityText: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
  },

  /* Divider */
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginHorizontal: 18,
    marginBottom: 16,
  },

  /* Features */
  featuresBlock: {
    paddingHorizontal: 18,
    gap: 10,
    paddingBottom: 4,
    flex: 1, 
  },
  featuresLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "47%",
    minWidth: 120,
  },
  featureIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureText: {
    flex: 1,
    fontSize: 12,
    color: "#374151",
    fontWeight: "500",
    lineHeight: 16,
    maxHeight: 32,
  },

  /* Delete button in action row */
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtnPressed: {
    backgroundColor: "#b91c1c",
  },

  /* Toggle row */
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingBottom: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    marginTop: 8,
  },
  toggle: {
    width: 40,
    height: 22,
    borderRadius: 20,
    justifyContent: "center",
    padding: 2,
  },
  toggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#fff",
  },
  toggleLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
  },

  /* ── Alert / Confirm Modal ── */
  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  alertBox: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 24,
    width: "100%",
    maxWidth: 360,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  alertTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 20,
  },
  alertButtons: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
  },
  alertBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 80,
    alignItems: "center",
  },
  alertBtnCancel: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  alertBtnCancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  alertBtnActivate: {
    backgroundColor: "#16a34a",
  },
  alertBtnDeactivate: {
    backgroundColor: "#f59e0b",
  },
  alertBtnDelete: {
    backgroundColor: "#ef4444",
  },
  alertBtnActionText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#ffffff",
  },

  /* badge group */
  badgeGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },

  /* Lock hint beside toggle */
  lockHint: {
    marginLeft: 4,
    justifyContent: "center",
  },

  /* Delete button locked state */
  deleteBtnLocked: {
    backgroundColor: "#94a3b8",
  },

  /* Got it button */
  alertBtnOk: {
    backgroundColor: "#f59e0b",
  },

  /* In-use icon row */
  inUseAlertIcon: {
    alignItems: "center",
    marginBottom: 12,
  },
  inUseBadge: {
  backgroundColor: "#f59e0b",
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 20,
},
inUseBadgeText: {
  color: "#fff",
  fontSize: 9,
  fontWeight: "800",
  letterSpacing: 0.5,
},
});