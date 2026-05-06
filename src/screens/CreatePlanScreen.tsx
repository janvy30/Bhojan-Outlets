import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  StatusBar,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "../navigation";
import api from "../services/api";
import Svg, { Path, Polyline, Line, Circle, Rect } from "react-native-svg";


const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IS_MOBILE = SCREEN_WIDTH < 600;
const IS_TABLET = SCREEN_WIDTH >= 600 && SCREEN_WIDTH < 960;
const IS_WEB = SCREEN_WIDTH >= 960;

/* =========================
   SVG ICON COMPONENTS
========================= */
const BackIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#1e293b" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M19 12H5" /><Path d="M12 19l-7-7 7-7" />
  </Svg>
);

const CheckIcon = ({ color = "#2563eb" }: { color?: string }) => (
  <Svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <Polyline points="20 6 9 17 4 12" />
  </Svg>
);

const UserIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><Circle cx="12" cy="7" r="4" />
  </Svg>
);

const DeviceIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><Line x1="12" y1="18" x2="12.01" y2="18" />
  </Svg>
);

const MoneyIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="2" y="6" width="20" height="12" rx="2" /><Circle cx="12" cy="12" r="3" />
    <Path d="M6 12h.01" strokeWidth={2.5} /><Path d="M18 12h.01" strokeWidth={2.5} />
  </Svg>
);

const PlanNameIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <Polyline points="14 2 14 8 20 8" /><Line x1="16" y1="13" x2="8" y2="13" /><Line x1="16" y1="17" x2="8" y2="17" />
  </Svg>
);

const IntegrationIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="18" cy="5" r="3" /><Circle cx="6" cy="12" r="3" /><Circle cx="18" cy="19" r="3" />
    <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </Svg>
);

const OutletIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <Polyline points="9 22 9 12 15 12 15 22" />
  </Svg>
);

const SaveIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <Polyline points="17 21 17 13 7 13 7 21" /><Polyline points="7 3 7 8 15 8" />
  </Svg>
);

const CalendarMonthlyIcon = ({ color, size = 20 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="4" width="18" height="18" rx="3" ry="3" stroke={color} />
    <Line x1="16" y1="2" x2="16" y2="6" stroke={color} /><Line x1="8" y1="2" x2="8" y2="6" stroke={color} />
    <Line x1="3" y1="10" x2="21" y2="10" stroke={color} /><Rect x="7" y="14" width="4" height="4" rx="1" fill={color} />
  </Svg>
);

const CalendarQuarterlyIcon = ({ color, size = 20 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="4" width="18" height="18" rx="3" ry="3" stroke={color} />
    <Line x1="16" y1="2" x2="16" y2="6" stroke={color} /><Line x1="8" y1="2" x2="8" y2="6" stroke={color} />
    <Line x1="3" y1="10" x2="21" y2="10" stroke={color} />
    <Rect x="7" y="14" width="4" height="4" rx="1" fill={color} /><Rect x="13" y="14" width="4" height="4" rx="1" fill={color} />
  </Svg>
);

const CalendarHalfYearlyIcon = ({ color, size = 20 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="4" width="18" height="18" rx="3" ry="3" stroke={color} />
    <Line x1="16" y1="2" x2="16" y2="6" stroke={color} /><Line x1="8" y1="2" x2="8" y2="6" stroke={color} />
    <Line x1="3" y1="10" x2="21" y2="10" stroke={color} />
    <Rect x="7" y="13" width="4" height="3" rx="1" fill={color} /><Rect x="13" y="13" width="4" height="3" rx="1" fill={color} />
    <Rect x="7" y="17" width="4" height="3" rx="1" fill={color} />
  </Svg>
);

const CalendarYearlyIcon = ({ color, size = 20 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="4" width="18" height="18" rx="3" ry="3" stroke={color} />
    <Line x1="16" y1="2" x2="16" y2="6" stroke={color} /><Line x1="8" y1="2" x2="8" y2="6" stroke={color} />
    <Line x1="3" y1="10" x2="21" y2="10" stroke={color} />
    <Polyline points="9 15 11 17 15 13" stroke={color} strokeWidth={2} />
  </Svg>
);

/* =========================
   HELPERS
========================= */
type ActionItem = { action_id: number; module_name: string; action_name: string };
type GroupedModule = { module_name: string; actions: ActionItem[] };

const groupByModule = (actions: ActionItem[]): GroupedModule[] => {
  const map: Record<string, ActionItem[]> = {};
  actions.forEach((a) => {
    if (!map[a.module_name]) map[a.module_name] = [];
    map[a.module_name].push(a);
  });
  return Object.entries(map).map(([module_name, acts]) => ({ module_name, actions: acts }));
};


/* =========================
   ROLE → ACTION MAPPING (-------hardcoded need to check-------)
========================= */
const ROLE_ACTION_MAP: Record<string, string[]> = {
  admin: [
    "Reserve Table", "Take Order", "Billing", "Receive Payment",
    "Mark KOT Ready", "Inventory Management", "Change Roles",
    "Change / Reset Password", "Reports", "Dashboards",
    "QR Code Input", "Reward Points",
  ],
  manager: [
    "Reserve Table", "Take Order", "Billing", "Receive Payment",
    "Change Roles", "Manage Users", "Change / Reset Password", "Reports",
    "Dashboards", "QR Code Input", "Reward Points",
  ],
  cashier: ["Reserve Table", "Take Order", "Billing", "Receive Payment", "Reports"],
  waiter: ["Reserve Table", "Take Order", "Billing", "Receive Payment"],
  captain: ["Reserve Table", "Take Order", "Billing", "Receive Payment"],
  chef: ["Mark KOT Ready"],
  "kitchen staff": ["Mark KOT Ready"],
  "store keeper": ["Inventory Management"],
  storekeeper: ["Inventory Management"],
};

const getActionIdsForRole = (roleName: string, allActions: ActionItem[]): number[] => {
  const allowed = (ROLE_ACTION_MAP[roleName.toLowerCase()] ?? []).map((n) => n.toLowerCase());
  if (allowed.length === 0) return [];
  return allActions
    .filter((a) => allowed.includes(a.action_name.toLowerCase()))
    .map((a) => a.action_id);
};

/* =========================
   FOCUSABLE INPUT
========================= */
const FocusableInput = ({ style, inputStyle, leftIcon, rightLabel, ...props }: any) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.inputWrapper, focused && styles.inputWrapperFocused, style]}>
      {leftIcon && <View style={styles.inputIcon}>{leftIcon}</View>}
      <TextInput
        {...props}
        style={[styles.input, inputStyle]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor="#94a3b8"
      />
      {rightLabel && <Text style={styles.inputRightLabel}>{rightLabel}</Text>}
    </View>
  );
};

/* =========================
   BILLING CARD
========================= */
function BillingCard({
  cycle, color, icon, discount, onChangeDiscount, layout = "vertical",
}: {
  cycle: string; color: string; icon: React.ReactNode;
  discount: string; onChangeDiscount: (v: string) => void;
  layout?: "vertical" | "horizontal" | "tablet";
}) {
  const [focused, setFocused] = useState(false);
  const label = cycle === "half-yearly" ? "HALF-YEARLY" : cycle.charAt(0).toUpperCase() + cycle.slice(1);
  const shortLabel = cycle === "half-yearly" ? "HALF-YR" : cycle.toUpperCase();

  if (layout === "tablet") {
    return (
      <View style={[tabletBillingStyles.card, { borderTopColor: color, borderTopWidth: 3 }]}>
        <View style={tabletBillingStyles.iconRow}>
          {icon}
          <Text style={[tabletBillingStyles.cycleText, { color }]}>{shortLabel}</Text>
        </View>
        <Text style={tabletBillingStyles.discountLabel}>DISCOUNT</Text>
        <View style={[tabletBillingStyles.inputWrapper, focused && { borderColor: color, borderWidth: 1.5 }]}>
          <TextInput
            placeholder="0" placeholderTextColor="#94a3b8" value={discount}
            keyboardType="numeric" style={[tabletBillingStyles.input, { outlineStyle: "none" } as any]}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onChangeText={onChangeDiscount} 
          />
          <Text style={[tabletBillingStyles.percentSymbol, { color }]}>%</Text>
        </View>
      </View>
    );
  }

  if (layout === "horizontal") {
    return (
      <View style={[mobileBillingStyles.card, { borderLeftColor: color, borderLeftWidth: 4 }]}>
        <View style={mobileBillingStyles.leftSection}>
          {icon}
          <View>
            <Text style={[mobileBillingStyles.cycleText, { color }]}>{label}</Text>
            <Text style={mobileBillingStyles.discountLabel}>DISCOUNT</Text>
          </View>
        </View>
        <View style={[mobileBillingStyles.inputWrapper, focused && { borderColor: color, borderWidth: 1.5 }]}>
          <TextInput
            placeholder="0" placeholderTextColor="#94a3b8" value={discount}
            keyboardType="numeric" style={[mobileBillingStyles.input, { outlineStyle: "none" } as any]}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onChangeText={onChangeDiscount}
          />
          <Text style={[mobileBillingStyles.percentSymbol, { color }]}>%</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[billingStyles.card, { borderTopColor: color, borderTopWidth: 3 }]}>
      <View style={billingStyles.labelRow}>
        {icon}
        <Text style={[billingStyles.cycleText, { color }]}>
          {cycle === "half-yearly" ? "HALF-YR" : cycle.toUpperCase()}
        </Text>
      </View>
      <Text style={billingStyles.discountLabel}>DISCOUNT</Text>
      <View style={[billingStyles.inputWrapper, focused && { borderColor: color, borderWidth: 1.5 }]}>
        <TextInput
          placeholder="0" placeholderTextColor="#94a3b8" value={discount}
          keyboardType="numeric" maxLength={2}  style={[billingStyles.input, { outlineStyle: "none" } as any]}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onChangeText={onChangeDiscount} 
        />
        <Text style={[billingStyles.percentSymbol, { color }]}>%</Text>
      </View>
    </View>
  );
}

/* =========================
   MAIN COMPONENT
========================= */
export default function CreatePlanScreen({ navigation }: any) {
  const { planId } = useLocalSearchParams();
  const isEdit = !!planId;

  /* STATE */
  const [planName, setPlanName] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [maxUsers, setMaxUsers] = useState("");
  const [maxDevices, setMaxDevices] = useState("");
  const [outletsAllowed, setOutletsAllowed] = useState("");
  const [posIntegration, setPosIntegration] = useState(false);
  const [thirdPartyIntegration, setThirdPartyIntegration] = useState(false);
  const [billingCycles, setBillingCycles] = useState([
    { cycle: "monthly", discount: "", duration: "30" },
    { cycle: "quarterly", discount: "", duration: "90" },
    { cycle: "half-yearly", discount: "", duration: "180" },
    { cycle: "yearly", discount: "", duration: "365" },
  ]);
  const [roles, setRoles] = useState<any[]>([]);
  const [actions, setActions] = useState<any[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
  const [selectedActions, setSelectedActions] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  /* FETCH */
  useEffect(() => {
    if (planId) {
      fetchMastersAndPlan(planId);
    } else {
      fetchMasters();
    }
  }, [planId]);

  const fetchMasters = async () => {
    try {
      const rolesRes = await api.get("/master/roles");
      const actionsRes = await api.get("/master/actions");
      setRoles(rolesRes.data.data || []);
      setActions(actionsRes.data.data || []);
    } catch {
      Alert.alert("Error", "Failed to load roles/actions");
    }
  };

  // Fetch masters first, then plan details using fresh data (fixes stale state bug)
  const fetchMastersAndPlan = async (id: any) => {
    try {
      // Step 1: fetch masters in parallel
      const [rolesRes, actionsRes] = await Promise.all([
        api.get("/master/roles"),
        api.get("/master/actions"),
      ]);
      const rolesData: any[] = rolesRes.data.data || [];
      const actionsData: any[] = actionsRes.data.data || [];

      // Set state so chips/checkboxes render
      setRoles(rolesData);
      setActions(actionsData);

      // Step 2: fetch plan details
      const res = await api.get(`/plans/${id}/details`);
      if (!res.data?.success) return;
      const p = res.data.data;

      // Populate basic fields
      setPlanName(p.plan_name);
      setBasePrice(String(p.base_price));
      setMaxUsers(String(p.max_users_allowed || 0));
      setMaxDevices(String(p.max_devices_allowed || 0));
      setOutletsAllowed(String(p.outlets_allowed || 0));
      setPosIntegration(p.pos_integration);
      setThirdPartyIntegration(p.third_party_integrations);

      // Populate billing cycles
      if (p.billing_options && p.billing_options.length > 0) {
        setBillingCycles(
          p.billing_options.map((b: any) => ({
            cycle: b.cycle,
            discount: String(b.discount),
            duration: String(b.duration),
          }))
        );
      }

      // Map role names → role IDs using fresh rolesData (NOT stale `roles` state)
      const roleMap = rolesData.reduce((acc: any, r: any) => {
        acc[r.role_name] = r.role_id;
        return acc;
      }, {});

      const roleIds = (p.roles || [])
        .map((name: string) => roleMap[name])
        .filter(Boolean);
      setSelectedRoles(roleIds);

      // Map action IDs using fresh actionsData
      const allActions: any[] = Object.values(p.actions || {}).flat();
      setSelectedActions(allActions.map((a: any) => a.action_id));

    } catch (err) {
      console.log("FETCH PLAN ERROR:", err);
      Alert.alert("Error", "Failed to load plan details");
    }
  };

  /* TOGGLES */
  const toggleRole = (id: number) => {
    const role = roles.find((r) => r.role_id === id);
    const roleName = role?.role_name?.toLowerCase() ?? "";
    const autoActionIds = getActionIdsForRole(roleName, actions);

    setSelectedRoles((prevRoles) => {
      const isRemoving = prevRoles.includes(id);
      const nextRoles = isRemoving
        ? prevRoles.filter((r) => r !== id)
        : [...prevRoles, id];

      setSelectedActions((prevActions) => {
        if (!isRemoving) {
          return [...new Set([...prevActions, ...autoActionIds])];
        } else {
          const remainingAutoIds = new Set<number>();
          nextRoles.forEach((remainingRoleId) => {
            const rRole = roles.find((r) => r.role_id === remainingRoleId);
            const rName = rRole?.role_name?.toLowerCase() ?? "";
            getActionIdsForRole(rName, actions).forEach((aid) => remainingAutoIds.add(aid));
          });
          return prevActions.filter(
            (aid) => !autoActionIds.includes(aid) || remainingAutoIds.has(aid)
          );
        }
      });

      return nextRoles;
    });
  };

  const toggleAction = (id: number) =>
    setSelectedActions((prev) => prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]);

  const toggleModule = (group: GroupedModule) => {
    const ids = group.actions.map((a) => a.action_id);
    const allSelected = ids.every((id) => selectedActions.includes(id));
    if (allSelected) {
      setSelectedActions((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedActions((prev) => [...new Set([...prev, ...ids])]);
    }
  };

  /* VALIDATION */
  const validate = () => {
    if (!planName.trim()) return "Plan name required";
    if (!basePrice) return "Base price required";
    if (Number(basePrice) <= 0) return "Base price must be greater than 0";
    if (maxUsers && Number(maxUsers) < 0) return "Invalid max users";
    if (maxDevices && Number(maxDevices) < 0) return "Invalid max devices";
    if (outletsAllowed && Number(outletsAllowed) < 0) return "Invalid outlets limit";
    return null;
  };

  /* SAVE */
  const handleSave = async () => {
    const error = validate();
    if (error) {
      Alert.alert("Validation", error);
      return;
    }
    try {
      setLoading(true);
      const payload = {
        plan_name: planName.trim(),
        base_price: Number(basePrice),
        max_users_allowed: Number(maxUsers || 0),
        max_devices_allowed: Number(maxDevices || 0),
        outlets_allowed: Number(outletsAllowed || 0),
        pos_integration: posIntegration,
        third_party_integrations: thirdPartyIntegration,
        billing_cycles: billingCycles.map((b) => ({
          cycle: b.cycle,
          discount: Number(b.discount || 0),
          duration: Number(b.duration),
        })),
        roles: selectedRoles,
        actions: selectedActions,
      };
      if (isEdit) {
        await api.put(`/plans/${planId}`, payload);
      } else {
        await api.post("/plans/create", payload);
      }
      Alert.alert("Success", isEdit ? "Plan updated successfully" : "Plan created successfully");
      router.replace("/admin/subscriptions");
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to save plan");
    } finally {
      setLoading(false);
    }
  };

  const billingColors: Record<string, string> = {
    monthly: "#3b82f6",
    quarterly: "#8b5cf6",
    "half-yearly": "#f59e0b",
    yearly: "#10b981",
  };

  const iconSize = IS_MOBILE ? 22 : IS_TABLET ? 20 : 22;
  const billingIcons: Record<string, React.ReactNode> = {
    monthly: <CalendarMonthlyIcon color={billingColors["monthly"]} size={iconSize} />,
    quarterly: <CalendarQuarterlyIcon color={billingColors["quarterly"]} size={iconSize} />,
    "half-yearly": <CalendarHalfYearlyIcon color={billingColors["half-yearly"]} size={iconSize} />,
    yearly: <CalendarYearlyIcon color={billingColors["yearly"]} size={iconSize} />,
  };

  const groupedModules = groupByModule(actions);

  const COLS = IS_MOBILE ? 2 : IS_TABLET ? 3 : 4;
  const moduleRows: GroupedModule[][] = [];
  for (let i = 0; i < groupedModules.length; i += COLS) {
    moduleRows.push(groupedModules.slice(i, i + COLS));
  }

  const billingLayout: "vertical" | "horizontal" | "tablet" = IS_WEB
    ? "vertical"
    : IS_TABLET
    ? "tablet"
    : "horizontal";

  /* =========================
     RENDER
  ========================= */
  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <BackIcon />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{isEdit ? "Edit Plan" : "Create Plan"}</Text>
          <Text style={styles.headerSub}>{isEdit ? "Update subscription details" : "Set up a new subscription"}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── PLAN DETAILS ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Plan Details</Text>
          </View>

          {IS_WEB ? (
            <>
              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 2, marginRight: 8 }]}>
                  <Text style={styles.label}>Plan Name</Text>
                  <FocusableInput placeholder="e.g. Professional Plan" value={planName} onChangeText={setPlanName} leftIcon={<PlanNameIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>No. of Outlets</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={outletsAllowed} onChangeText={setOutletsAllowed} leftIcon={<OutletIcon />} />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Base Price (₹)</Text>
                  <FocusableInput placeholder="0.00" keyboardType="numeric" value={basePrice} onChangeText={setBasePrice} leftIcon={<MoneyIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginHorizontal: 3 }]}>
                  <Text style={styles.label}>Max Users</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={maxUsers} onChangeText={setMaxUsers} leftIcon={<UserIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Max Devices</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={maxDevices} onChangeText={setMaxDevices} leftIcon={<DeviceIcon />} />
                </View>
              </View>
            </>
          ) : IS_TABLET ? (
            <>
              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Plan Name</Text>
                  <FocusableInput placeholder="e.g. Professional Plan" value={planName} onChangeText={setPlanName} leftIcon={<PlanNameIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>No. of Outlets</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={outletsAllowed} onChangeText={setOutletsAllowed} leftIcon={<OutletIcon />} />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Base Price (₹)</Text>
                  <FocusableInput placeholder="0.00" keyboardType="numeric" value={basePrice} onChangeText={setBasePrice} leftIcon={<MoneyIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Max Users</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={maxUsers} onChangeText={setMaxUsers} leftIcon={<UserIcon />} />
                </View>
              </View>
              <View style={[styles.inputGroup, { width: "50%", paddingRight: 4 }]}>
                <Text style={styles.label}>Max Devices</Text>
                <FocusableInput placeholder="0" keyboardType="numeric" value={maxDevices} onChangeText={setMaxDevices} leftIcon={<DeviceIcon />} />
              </View>
            </>
          ) : (
            <>
              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Plan Name</Text>
                  <FocusableInput placeholder="e.g. Pro Plan" value={planName} onChangeText={setPlanName} leftIcon={<PlanNameIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>No. of Outlets</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={outletsAllowed} onChangeText={setOutletsAllowed} leftIcon={<OutletIcon />} />
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Base Price (₹)</Text>
                <FocusableInput placeholder="0.00" keyboardType="numeric" value={basePrice} onChangeText={setBasePrice} leftIcon={<MoneyIcon />} />
              </View>
              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Max Users</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={maxUsers} onChangeText={setMaxUsers} leftIcon={<UserIcon />} />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Max Devices</Text>
                  <FocusableInput placeholder="0" keyboardType="numeric" value={maxDevices} onChangeText={setMaxDevices} leftIcon={<DeviceIcon />} />
                </View>
              </View>
            </>
          )}

          <View style={styles.divider} />

          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <View style={styles.toggleIconWrap}><IntegrationIcon /></View>
              <View style={styles.toggleText}>
                <Text style={styles.toggleTitle}>POS Integration</Text>
                <Text style={styles.toggleSub}>Point of Sale system access</Text>
              </View>
            </View>
            <Pressable onPress={() => setPosIntegration(!posIntegration)} style={[styles.switch, posIntegration && styles.switchOn]}>
              <View style={[styles.switchThumb, posIntegration && styles.switchThumbOn]} />
            </Pressable>
          </View>

          <View style={styles.divider} />

          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <View style={styles.toggleIconWrap}><IntegrationIcon /></View>
              <View style={styles.toggleText}>
                <Text style={styles.toggleTitle}>Third-Party Integration</Text>
                <Text style={styles.toggleSub}>External service connections</Text>
              </View>
            </View>
            <Pressable onPress={() => setThirdPartyIntegration(!thirdPartyIntegration)} style={[styles.switch, thirdPartyIntegration && styles.switchOn]}>
              <View style={[styles.switchThumb, thirdPartyIntegration && styles.switchThumbOn]} />
            </Pressable>
          </View>
        </View>

        {/* ── BILLING ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Billing Configuration</Text>
          </View>
          <View style={[styles.divider, { marginTop: 0, marginBottom: 16 }]} />

          {IS_WEB ? (
            <View style={styles.billingRow}>
              {billingCycles.map((b, index) => (
                <View key={b.cycle} style={{ flex: 1, marginHorizontal: 4 }}>
                  <BillingCard
                    cycle={b.cycle} color={billingColors[b.cycle]} icon={billingIcons[b.cycle]}
                    discount={b.discount} layout="vertical"
                    onChangeDiscount={(val: string) => {
                      const updated = [...billingCycles]; updated[index].discount = val; setBillingCycles(updated);
                    }}
                  />
                </View>
              ))}
            </View>
          ) : IS_TABLET ? (
            <View style={styles.tabletBillingGrid}>
              {billingCycles.map((b, index) => (
                <View key={b.cycle} style={styles.tabletBillingCell}>
                  <BillingCard
                    cycle={b.cycle} color={billingColors[b.cycle]} icon={billingIcons[b.cycle]}
                    discount={b.discount} layout="tablet"
                    onChangeDiscount={(val: string) => {
                      const updated = [...billingCycles]; updated[index].discount = val; setBillingCycles(updated);
                    }}
                  />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.mobileBillingStack}>
              {billingCycles.map((b, index) => (
                <BillingCard
                  key={b.cycle} cycle={b.cycle} color={billingColors[b.cycle]} icon={billingIcons[b.cycle]}
                  discount={b.discount} layout="horizontal"
                  onChangeDiscount={(val: string) => {
                    const updated = [...billingCycles]; updated[index].discount = val; setBillingCycles(updated);
                  }}
                />
              ))}
            </View>
          )}
        </View>

        {/* ── ROLES ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Select Roles</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{selectedRoles.length} selected</Text>
            </View>
          </View>
          <View style={styles.chipGrid}>
            {roles
              .filter((role) => role.role_name?.toLowerCase() !== "admin")
              .map((role) => {
              const selected = selectedRoles.includes(role.role_id);
              return (
                <Pressable key={role.role_id} onPress={() => toggleRole(role.role_id)} style={[styles.chip, selected && styles.chipSelected]}>
                  {selected && <View style={styles.chipCheck}><CheckIcon color="#fff" /></View>}
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{role.role_name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── MODULES ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Select Modules</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{selectedActions.length} selected</Text>
            </View>
          </View>

          {moduleRows.map((rowGroups, rowIdx) => (
            <View key={rowIdx} style={styles.moduleGridRow}>
              {rowGroups.map((group) => {
                const ids = group.actions.map((a) => a.action_id);
                const allSelected = ids.every((id) => selectedActions.includes(id));
                const someSelected = ids.some((id) => selectedActions.includes(id));

                return (
                  <View key={group.module_name} style={[styles.moduleCell, (allSelected || someSelected) && styles.moduleCellActive]}>
                    <Pressable onPress={() => toggleModule(group)} style={styles.moduleHeader}>
                      <View style={[
                        styles.moduleHeaderCheckbox,
                        allSelected && styles.moduleHeaderCheckboxOn,
                        someSelected && !allSelected && styles.moduleHeaderCheckboxPartial,
                      ]}>
                        {allSelected && <CheckIcon color="#fff" />}
                        {someSelected && !allSelected && <View style={styles.partialDash} />}
                      </View>
                      <Text style={[styles.moduleHeaderText, (allSelected || someSelected) && styles.moduleHeaderTextActive]} numberOfLines={2}>
                        {group.module_name}
                      </Text>
                    </Pressable>
                    <View style={styles.moduleDivider} />
                    {group.actions.map((action, aIdx) => {
                      const sel = selectedActions.includes(action.action_id);
                      return (
                        <Pressable key={action.action_id} onPress={() => toggleAction(action.action_id)}
                          style={[styles.actionRow, aIdx < group.actions.length - 1 && styles.actionRowBorder]}>
                          <View style={[styles.actionCheckbox, sel && styles.actionCheckboxOn]}>
                            {sel && <CheckIcon color="#fff" />}
                          </View>
                          <Text style={[styles.actionLabel, sel && styles.actionLabelOn]} numberOfLines={2}>
                            {action.action_name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                );
              })}
              {rowGroups.length < COLS &&
                Array.from({ length: COLS - rowGroups.length }).map((_, i) => (
                  <View key={`pad-${i}`} style={styles.moduleCellPad} />
                ))}
            </View>
          ))}
        </View>

        {/* SAVE */}
        <Pressable
          style={({ pressed }) => [styles.saveBtn, pressed && styles.saveBtnPressed, loading && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <SaveIcon />
          <Text style={styles.saveText}>
            {loading ? "Saving..." : isEdit ? "Update Plan" : "Create Plan"}
          </Text>
        </Pressable>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

/* =========================
   STYLES
========================= */

/* =========================
   WEB BILLING CARD STYLES
========================= */
const billingStyles = StyleSheet.create({
  card: {
    borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0",
    backgroundColor: "#ffffff", padding: 14, gap: 8, overflow: "hidden",
  },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  cycleText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, flexShrink: 1 },
  discountLabel: { fontSize: 10, fontWeight: "600", color: "#94a3b8", letterSpacing: 0.5 },
  inputWrapper: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#e2e8f0",
    borderRadius: 10, backgroundColor: "#f8fafc",
    paddingHorizontal: 10, paddingVertical: 10,
  },
  input: { flex: 1, fontSize: 16, fontWeight: "600", color: "#0f172a", textAlign: "center", padding: 0 },
  percentSymbol: { fontSize: 14, fontWeight: "700", marginLeft: 4 },
});

/* =========================
   TABLET BILLING CARD STYLES
========================= */
const tabletBillingStyles = StyleSheet.create({
  card: {
    borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0",
    backgroundColor: "#ffffff", padding: 16, gap: 8, overflow: "hidden",
  },
  iconRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  cycleText: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },
  discountLabel: { fontSize: 10, fontWeight: "600", color: "#94a3b8", letterSpacing: 0.5 },
  inputWrapper: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#e2e8f0",
    borderRadius: 10, backgroundColor: "#f8fafc",
    paddingHorizontal: 12, paddingVertical: 11,
  },
  input: { flex: 1, fontSize: 17, fontWeight: "700", color: "#0f172a", textAlign: "center", padding: 0 },
  percentSymbol: { fontSize: 14, fontWeight: "700", marginLeft: 4 },
});

/* =========================
   MOBILE BILLING CARD STYLES
========================= */
const mobileBillingStyles = StyleSheet.create({
  card: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0",
    backgroundColor: "#ffffff", paddingVertical: 14, paddingHorizontal: 16,
    marginBottom: 10, overflow: "hidden", gap: 12,
  },
  leftSection: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  cycleText: { fontSize: 13, fontWeight: "700", letterSpacing: 0.3 },
  discountLabel: { fontSize: 10, fontWeight: "600", color: "#94a3b8", letterSpacing: 0.4, marginTop: 1 },
  inputWrapper: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#e2e8f0",
    borderRadius: 10, backgroundColor: "#f8fafc",
    paddingHorizontal: 12, paddingVertical: 10, minWidth: 90,
  },
  input: { flex: 1, fontSize: 16, fontWeight: "700", color: "#0f172a", textAlign: "center", padding: 0, minWidth: 40 },
  percentSymbol: { fontSize: 14, fontWeight: "700", marginLeft: 4 },
});

/* =========================
   MAIN STYLES
========================= */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f1f5f9" },
  header: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#ffffff",
    paddingTop: IS_MOBILE ? 48 : IS_TABLET ? 50 : 52,
    paddingBottom: 14,
    paddingHorizontal: IS_MOBILE ? 16 : IS_TABLET ? 20 : 16,
    borderBottomWidth: 1, borderBottomColor: "#e2e8f0",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 3,
  },
  backBtn: {
    width: IS_MOBILE ? 38 : 40, height: IS_MOBILE ? 38 : 40, borderRadius: 10,
    backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "#e2e8f0",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { fontSize: IS_MOBILE ? 16 : IS_TABLET ? 17 : 18, fontWeight: "700", color: "#0f172a", letterSpacing: -0.3 },
  headerSub: { fontSize: IS_MOBILE ? 11 : 12, color: "#64748b", marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: {
    padding: IS_MOBILE ? 12 : IS_TABLET ? 16 : 16,
    paddingTop: 16,
    ...(IS_TABLET ? { maxWidth: 800, alignSelf: "center" as any, width: "100%" } : {}),
  },
  card: {
    backgroundColor: "#ffffff", borderRadius: 16,
    padding: IS_MOBILE ? 14 : IS_TABLET ? 18 : 20,
    marginBottom: 14, borderWidth: 1, borderColor: "#e2e8f0",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  cardTitle: { fontSize: IS_MOBILE ? 14 : IS_TABLET ? 14 : 15, fontWeight: "700", color: "#0f172a", letterSpacing: -0.2 },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 11, fontWeight: "600", color: "#475569", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1.5, borderColor: "#e2e8f0",
    borderRadius: 12, backgroundColor: "#f8fafc", overflow: "hidden",
  },
  inputWrapperFocused: {
    borderColor: "#2563eb", backgroundColor: "#ffffff",
    shadowColor: "#2563eb", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 2,
  },
  inputIcon: {
    paddingHorizontal: IS_MOBILE ? 10 : 12, paddingVertical: 12,
    borderRightWidth: 1, borderRightColor: "#e2e8f0", backgroundColor: "#f1f5f9",
  },
  input: {
    flex: 1, paddingHorizontal: IS_MOBILE ? 10 : 14, paddingVertical: IS_MOBILE ? 11 : 12,
    fontSize: IS_MOBILE ? 13 : 14, color: "#0f172a", outlineStyle: "none" as any,
  },
  inputRightLabel: { paddingHorizontal: 12, fontSize: 13, color: "#94a3b8", fontWeight: "600" },
  row: { flexDirection: "row" },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: IS_MOBILE ? 4 : 2 },
  toggleLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: 10 },
  toggleIconWrap: {
    width: 34, height: 34, borderRadius: 8, backgroundColor: "#f8fafc",
    borderWidth: 1, borderColor: "#e2e8f0", alignItems: "center", justifyContent: "center",
  },
  toggleText: { flex: 1 },
  toggleTitle: { fontSize: IS_MOBILE ? 13 : IS_TABLET ? 13 : 14, fontWeight: "600", color: "#1e293b" },
  toggleSub: { fontSize: 11, color: "#94a3b8", marginTop: 1 },
  switch: {
    width: IS_MOBILE ? 44 : 46, height: IS_MOBILE ? 24 : 25,
    borderRadius: 13, backgroundColor: "#e2e8f0", justifyContent: "center", paddingHorizontal: 3,
  },
  switchOn: { backgroundColor: "#2563eb" },
  switchThumb: {
    width: IS_MOBILE ? 18 : 19, height: IS_MOBILE ? 18 : 19, borderRadius: 10,
    backgroundColor: "#ffffff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15, shadowRadius: 2, elevation: 2, alignSelf: "flex-start",
  },
  switchThumbOn: { alignSelf: "flex-end" },
  divider: { height: 1, backgroundColor: "#f1f5f9", marginVertical: 12 },
  billingRow: { flexDirection: "row" },
  mobileBillingStack: { flexDirection: "column" },
  tabletBillingGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  tabletBillingCell: { width: "50%", paddingHorizontal: 4, marginBottom: 8 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: IS_MOBILE ? 8 : 10 },
  chip: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: IS_MOBILE ? 12 : IS_TABLET ? 14 : 14,
    paddingVertical: IS_MOBILE ? 8 : 9,
    borderRadius: 20, borderWidth: 1.5, borderColor: "#e2e8f0", backgroundColor: "#f8fafc", gap: 5,
  },
  chipSelected: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  chipCheck: { width: 14, height: 14, alignItems: "center", justifyContent: "center" },
  chipText: { fontSize: IS_MOBILE ? 12 : 13, fontWeight: "500", color: "#475569" },
  chipTextSelected: { color: "#ffffff", fontWeight: "600" },
  countBadge: { backgroundColor: "#eff6ff", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: "#bfdbfe" },
  countText: { fontSize: 11, fontWeight: "600", color: "#2563eb" },
  moduleGridRow: { flexDirection: "row", gap: IS_MOBILE ? 6 : 8, marginBottom: IS_MOBILE ? 6 : 8, alignItems: "flex-start" },
  moduleCell: { flex: 1, borderWidth: 1.5, borderColor: "#e2e8f0", borderRadius: 10, backgroundColor: "#f8fafc", overflow: "hidden" },
  moduleCellActive: { borderColor: "#bfdbfe", backgroundColor: "#f0f7ff" },
  moduleCellPad: { flex: 1 },
  moduleHeader: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: IS_MOBILE ? 7 : 8, paddingTop: IS_MOBILE ? 9 : 9, paddingBottom: IS_MOBILE ? 7 : 7,
  },
  moduleHeaderCheckbox: {
    width: 16, height: 16, borderRadius: 4, borderWidth: 1.5, borderColor: "#cbd5e1",
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  moduleHeaderCheckboxOn: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  moduleHeaderCheckboxPartial: { backgroundColor: "#93c5fd", borderColor: "#93c5fd" },
  partialDash: { width: 8, height: 2, borderRadius: 1, backgroundColor: "#fff" },
  moduleHeaderText: {
    flex: 1, fontSize: IS_MOBILE ? 11 : IS_TABLET ? 11 : 10, fontWeight: "700",
    color: "#334155", letterSpacing: 0.2, lineHeight: IS_MOBILE ? 14 : 13,
  },
  moduleHeaderTextActive: { color: "#1d4ed8" },
  moduleDivider: { height: 1, backgroundColor: "#e2e8f0" },
  actionRow: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: IS_MOBILE ? 7 : 8, paddingVertical: IS_MOBILE ? 7 : 7,
  },
  actionRowBorder: { borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  actionCheckbox: {
    width: 14, height: 14, borderRadius: 3, borderWidth: 1.5, borderColor: "#cbd5e1",
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  actionCheckboxOn: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  actionLabel: { flex: 1, fontSize: IS_MOBILE ? 11 : IS_TABLET ? 11 : 10, color: "#64748b", lineHeight: IS_MOBILE ? 14 : 13 },
  actionLabelOn: { color: "#1e40af", fontWeight: "600" },
  saveBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: "#2563eb", paddingVertical: IS_MOBILE ? 15 : IS_TABLET ? 16 : 16,
    borderRadius: 14, gap: 10, marginTop: 4,
    shadowColor: "#2563eb", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  saveBtnPressed: { backgroundColor: "#1d4ed8", shadowOpacity: 0.15 },
  saveBtnDisabled: { backgroundColor: "#93c5fd", shadowOpacity: 0, elevation: 0 },
  saveText: { color: "#ffffff", fontSize: IS_MOBILE ? 15 : 16, fontWeight: "700", letterSpacing: 0.3 },
});