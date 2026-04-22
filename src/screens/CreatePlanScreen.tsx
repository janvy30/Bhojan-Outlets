import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "../navigation";
import api from "../services/api";

export default function CreatePlanScreen({ navigation }: any) {
    const { planId } = useLocalSearchParams();
    const isEdit = !!planId;
  /* =========================
     STATE
  ========================= */
  const [planName, setPlanName] = useState("");
  const [basePrice, setBasePrice] = useState("");

  const [maxUsers, setMaxUsers] = useState("");
  const [maxDevices, setMaxDevices] = useState("");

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

  /* =========================
     FETCH MASTER DATA
  ========================= */
  useEffect(() => {
    fetchMasters();

    if (planId) {
      fetchPlanDetails(planId);
    }
  }, [planId]);

  const fetchMasters = async () => {
    try {
      const rolesRes = await api.get("/master/roles");
      const actionsRes = await api.get("/master/actions");

      setRoles(rolesRes.data.data || []);
      setActions(actionsRes.data.data || []);
    } catch (err: any) {
      Alert.alert("Error", "Failed to load roles/actions");
    }
  };

  const fetchPlanDetails = async (id: any) => {
  try {
    const res = await api.get(`/plans/${id}/details`);

    if (!res.data?.success) return;

    const p = res.data.data;

    setPlanName(p.plan_name);
    setBasePrice(String(p.base_price));

    setMaxUsers(String(p.max_users_allowed || 0));
    setMaxDevices(String(p.max_devices_allowed || 0));

    setPosIntegration(p.pos_integration);
    setThirdPartyIntegration(p.third_party_integrations);

    // billing
    setBillingCycles(
      p.billing_options.map((b: any) => ({
        cycle: b.cycle,
        discount: String(b.discount),
        duration: String(b.duration),
      }))
    );

    // roles
    //   FIX: convert role names → role_ids
const roleMap = roles.reduce((acc: any, r: any) => {
  acc[r.role_name] = r.role_id;
  return acc;
}, {});

const roleIds = (p.roles || [])
  .map((name: string) => roleMap[name])
  .filter(Boolean);

setSelectedRoles(roleIds);

    // actions
    const allActions = Object.values(p.actions || {}).flat();
    setSelectedActions(allActions.map((a: any) => a.action_id));

  } catch (err) {
    console.log("FETCH PLAN ERROR:", err);
  }
};

  /* =========================
     TOGGLE HELPERS
  ========================= */
  const toggleRole = (id: number) => {
    setSelectedRoles((prev) =>
      prev.includes(id)
        ? prev.filter((r) => r !== id)
        : [...prev, id]
    );
  };

  const toggleAction = (id: number) => {
    setSelectedActions((prev) =>
      prev.includes(id)
        ? prev.filter((a) => a !== id)
        : [...prev, id]
    );
  };

  /* =========================
     VALIDATION
  ========================= */
  const validate = () => {
    if (!planName.trim()) return "Plan name required";
    if (!basePrice) return "Base price required";

    if (Number(basePrice) <= 0)
      return "Base price must be greater than 0";

    if (maxUsers && Number(maxUsers) < 0)
      return "Invalid max users";

    if (maxDevices && Number(maxDevices) < 0)
      return "Invalid max devices";

    return null;
  };

  /* =========================
     SAVE PLAN
  ========================= */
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

      Alert.alert("Success", "Plan created successfully");

      router.replace("/admin/subscriptions");

    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to create plan");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     UI
  ========================= */
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>
        {isEdit ? "Edit Plan" : "Create Plan"}
      </Text>

      <TextInput
        placeholder="Plan Name"
        value={planName}
        onChangeText={setPlanName}
        style={styles.input}
      />

      <TextInput
        placeholder="Base Price"
        keyboardType="numeric"
        value={basePrice}
        onChangeText={setBasePrice}
        style={styles.input}
      />

      <TextInput
        placeholder="Max Users Allowed"
        keyboardType="numeric"
        value={maxUsers}
        onChangeText={setMaxUsers}
        style={styles.input}
      />

      <TextInput
        placeholder="Max Devices Allowed"
        keyboardType="numeric"
        value={maxDevices}
        onChangeText={setMaxDevices}
        style={styles.input}
      />

      {/* INTEGRATIONS */}
      <Text style={styles.section}>POS Integration</Text>
      <Pressable
        style={[styles.toggle, posIntegration && styles.selected]}
        onPress={() => setPosIntegration(!posIntegration)}
      >
        <Text>{posIntegration ? "YES" : "NO"}</Text>
      </Pressable>

      <Text style={styles.section}>Third Party Integration</Text>
      <Pressable
        style={[
          styles.toggle,
          thirdPartyIntegration && styles.selected,
        ]}
        onPress={() =>
          setThirdPartyIntegration(!thirdPartyIntegration)
        }
      >
        <Text>{thirdPartyIntegration ? "YES" : "NO"}</Text>
      </Pressable>

      {/* BILLING */}
      <Text style={styles.section}>Billing Configuration</Text>

      {billingCycles.map((b, index) => (
        <View key={b.cycle} style={styles.billingRow}>
          <Text style={styles.cycle}>{b.cycle}</Text>

          <TextInput
            placeholder="Discount %"
            value={b.discount}
            keyboardType="numeric"
            style={styles.smallInput}
            onChangeText={(val) => {
              const updated = [...billingCycles];
              updated[index].discount = val;
              setBillingCycles(updated);
            }}
          />

          <TextInput
            placeholder="Days"
            value={b.duration}
            keyboardType="numeric"
            style={styles.smallInput}
            onChangeText={(val) => {
              const updated = [...billingCycles];
              updated[index].duration = val;
              setBillingCycles(updated);
            }}
          />
        </View>
      ))}

      {/* ROLES */}
      <Text style={styles.section}>Select Roles</Text>

      {roles.map((role) => (
        <Pressable
          key={role.role_id}
          onPress={() => toggleRole(role.role_id)}
          style={[
            styles.selectItem,
            selectedRoles.includes(role.role_id) &&
              styles.selectedItem,
          ]}
        >
          <Text>{role.role_name}</Text>
        </Pressable>
      ))}

      {/* ACTIONS */}
      <Text style={styles.section}>Select Modules</Text>

      {actions.map((a) => (
        <Pressable
          key={a.action_id}
          onPress={() => toggleAction(a.action_id)}
          style={[
            styles.selectItem,
            selectedActions.includes(a.action_id) &&
              styles.selectedItem,
          ]}
        >
          <Text>
            {a.module_name} - {a.action_name}
          </Text>
        </Pressable>
      ))}

      {/* SAVE */}
      <Pressable
        style={styles.saveBtn}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.saveText}>
          {loading ? "Saving..." : "Create Plan"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f8fafc",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
  },

  section: {
    marginTop: 16,
    fontWeight: "700",
  },

  toggle: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginVertical: 5,
    alignItems: "center",
  },

  selected: {
    backgroundColor: "#dbeafe",
    borderColor: "#2563eb",
  },

  billingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  cycle: {
    width: 100,
    fontWeight: "600",
  },

  smallInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 8,
    marginHorizontal: 5,
    borderRadius: 6,
    width: 80,
    backgroundColor: "#fff",
  },

  selectItem: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginVertical: 5,
  },

  selectedItem: {
    backgroundColor: "#dbeafe",
    borderColor: "#2563eb",
  },

  saveBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },

  saveText: {
    color: "#fff",
    fontWeight: "700",
  },
});
