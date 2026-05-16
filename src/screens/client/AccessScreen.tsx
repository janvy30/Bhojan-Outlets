import AsyncStorage from "@react-native-async-storage/async-storage"
import { useEffect, useState } from "react"
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native"
import Svg, { Path } from "react-native-svg"

import AccessCards from "../../components/client/access/AccessCards"
import AccessTable from "../../components/client/access/AccessTable"
import BASE_URL from "../../config/api"
import { authFetch } from "../../utils/authFetch"
import { getSelectedOutlet } from "../../utils/outletStore";
import { useBreakpoint } from "../../hooks/usebreakpoint"

const normalizeRole = (roleName: string) => {
  const name = roleName.toUpperCase()
  if (name.includes("ADMIN")) return "ADMIN"
  if (name.includes("MANAGER")) return "MANAGER"
  if (name.includes("CAPTAIN") || name.includes("WAITER")) return "CAPTAIN"
  if (name.includes("CASHIER")) return "CASHIER"
  if (name.includes("CHEF") || name.includes("KITCHEN")) return "CHEF"
  if (name.includes("STORE")) return "STORE KEEPER"
  return roleName
}

export default function AccessScreen() {
  const { isSmallPhone, isMobile } = useBreakpoint()
  const { width } = useWindowDimensions()

  const [accessState, setAccessState] = useState<any>({})
  const [outletKey, setOutletKey] = useState("");
  const [roles, setRoles] = useState<any[]>([])
  const [actionsList, setActionsList] = useState<any[]>([])
  const [roleGroups, setRoleGroups] = useState<any>({})
  const [groupNames, setGroupNames] = useState<string[]>([])

  const [successModal, setSuccessModal] = useState(false)
  const [errorModal, setErrorModal] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      const outlet = getSelectedOutlet();
      const newKey = outlet?.client_id || "";
      setOutletKey((prev) => {
        if (prev !== newKey) {
          console.log("Outlet changed:", newKey);
          return newKey;
        }
        return prev;
      });
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const buildRoleGroups = (roles: any[]) => {
    const map: any = {}
    setRoleGroups({})
    setGroupNames([])
    roles.forEach((role) => {
      const group = normalizeRole(role.role_name)
      if (group === "ADMIN") return
      if (!map[group]) map[group] = []
      map[group].push(role)
    })
    Object.keys(map).forEach((key) => {
      if (!map[key] || map[key].length === 0) delete map[key]
    })
    setRoleGroups(map)
    setGroupNames(Object.keys(map))
  }

  useEffect(() => {
    if (roles.length > 0 && groupNames.length > 0 && actionsList.length > 0 && outletKey) {
      loadExistingPermissions();
    }
  }, [roles, groupNames, actionsList, outletKey]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const token = await AsyncStorage.getItem("accessToken")
        if (!token) return
        const res = await authFetch(`${BASE_URL}/roles`)
        const json = await res.json()
        const fetchedRoles = json.data || []
        setRoles(fetchedRoles)
        buildRoleGroups(fetchedRoles)
      } catch (err) {
        console.log("ROLES FETCH ERROR:", err)
      }
    }
    fetchRoles()
  }, [outletKey])

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const res = await authFetch(`${BASE_URL}/permissions/plan-actions`)
        const json = await res.json()
        setActionsList(json.data || [])
      } catch (err) {
        console.log("PLAN ACTIONS FETCH ERROR:", err)
      }
    }
    fetchActions()
  }, [outletKey])

  const loadExistingPermissions = async () => {
    try {
      const initial: any = {}
      actionsList.forEach((action: any) => {
        initial[action.action_name] = {}
        groupNames.forEach((group: string) => {
          const isGuest = group?.toUpperCase().includes("GUEST")
          initial[action.action_name][group] = {
            allowed: false,
            is_enabled: true,
            is_default: isGuest ? true : false
          }
        })
      })

      for (const role of roles) {
        if (normalizeRole(role.role_name) === "ADMIN") continue
        const res = await authFetch(`${BASE_URL}/permissions/by-role/${role.role_id}`)
        const json = await res.json()
        const perms = json.data || []
        const groupMap: any = {};

        perms.forEach((p: any) => {
          const action = actionsList.find((a: any) => a.action_id === p.action_id);
          if (!action || !action.action_id) return;
          const group = normalizeRole(role.role_name);
          if (group === "ADMIN") return;
          if (!groupMap[action.action_name]) groupMap[action.action_name] = {};
          if (!groupMap[action.action_name][group]) {
            groupMap[action.action_name][group] = { allowed: false, is_enabled: false, is_default: false };
          }
          const current = groupMap[action.action_name][group];
          groupMap[action.action_name][group] = {
            allowed: current.allowed || (p.allowed === true),
            is_enabled: current.is_enabled || (p.is_enabled === true),
            is_default: current.is_default || (p.is_default === true)
          };
        });

        Object.keys(groupMap).forEach(actionName => {
          Object.keys(groupMap[actionName]).forEach(group => {
            initial[actionName][group] = groupMap[actionName][group];
          });
        });
      }
      setAccessState(initial)
    } catch (err) {
      console.log("LOAD PERMISSIONS ERROR:", err)
    }
  }

  const handleSavePermissions = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const payload: any[] = [];

      Object.keys(accessState).forEach((actionName) => {
        const action = actionsList.find((a) => a.action_name === actionName);
        if (!action) return;

        Object.keys(roleGroups).forEach((groupName) => {
          const rolesInGroup = roleGroups[groupName];
          const data = accessState[actionName]?.[groupName];
          if (!data) return;

          const allowed = data.allowed === true;
          const is_enabled = data.is_enabled === true;
          const is_default = data.is_default === true;

          rolesInGroup.forEach((roleObj: any) => {
            if (!roleObj.role_id) return;
            payload.push({ role_id: roleObj.role_id, action_id: action.action_id, allowed, is_enabled, is_default });
          });
        });
      });

      console.log("FINAL PAYLOAD:", payload);

      const res = await authFetch(`${BASE_URL}/permissions/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: payload })
      });

      const json = await res.json();

      if (json.success) {
        setSuccessModal(true);
        await loadExistingPermissions();
      } else {
        setErrorMessage(json.message || "Unable to save permissions");
        setErrorModal(true);
      }
    } catch (err) {
      console.log("SAVE ERROR:", err);
      setErrorMessage("Something went wrong. Please try again.");
      setErrorModal(true);
    }
  };

  const padH      = isSmallPhone ? 14 : isMobile ? 16 : 24
  const padT      = isSmallPhone ? 10 : 12
  const titleSize = isSmallPhone ? 20 : isMobile ? 22 : 26
  const subSize   = isSmallPhone ? 12 : 14
  const savePad   = isSmallPhone ? 12 : 14
  const saveFontSz = isSmallPhone ? 13 : 15

  return (
    <View style={styles.root}>

      {/* TOP SECTION */}
      <View style={[styles.topSection, { paddingHorizontal: padH, paddingTop: padT }]}>
        <View style={[styles.header, { marginBottom: isSmallPhone ? 10 : 12 }]}>
          <Text style={[styles.title, { fontSize: titleSize }]}>Access Control</Text>
          <Text style={[styles.subtitle, { fontSize: subSize }]}>Manage permissions locally</Text>
        </View>
        <AccessCards accessState={accessState} total={actionsList.length} />
      </View>

      {/* TABLE */}
      <View style={styles.tableArea}>
        <View style={styles.tableBox}>
          <AccessTable
            accessState={accessState}
            setAccessState={setAccessState}
            rolesFromDB={groupNames}
            actionsList={actionsList}
          />
        </View>
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, { paddingVertical: savePad }]}
          onPress={handleSavePermissions}
        >
          <Text style={[styles.saveText, { fontSize: saveFontSz }]}>Save Permissions</Text>
        </TouchableOpacity>
      </View>

      {/* SUCCESS MODAL */}
      <Modal visible={successModal} transparent animationType="fade" onRequestClose={() => setSuccessModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconCircle}>
              <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
                <Path d="M20 6L9 17l-5-5" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
            <Text style={styles.modalTitle}>Permissions Saved!</Text>
            <Text style={styles.modalSubtitle}>Access permissions have been updated successfully.</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setSuccessModal(false)}>
              <Text style={styles.modalButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ERROR MODAL */}
      <Modal visible={errorModal} transparent animationType="fade" onRequestClose={() => setErrorModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconCircleError}>
              <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
                <Path d="M18 6L6 18M6 6l12 12" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
            <Text style={styles.modalTitleError}>Save Failed</Text>
            <Text style={styles.modalSubtitle}>{errorMessage}</Text>
            <TouchableOpacity style={styles.modalButtonError} onPress={() => setErrorModal(false)}>
              <Text style={styles.modalButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f5f7fb" },
  topSection: {
    paddingBottom: 8, backgroundColor: "#f5f7fb",
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }, zIndex: 10,
  },
  header: {},
  title: { fontWeight: "700", color: "#111" },
  subtitle: { color: "#666", marginTop: 4 },
  tableArea: { flex: 1, overflow: "hidden", marginHorizontal: 0 },
  tableBox: { flex: 1, backgroundColor: "#fff", overflow: "hidden" },
  footer: {
    backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: "#E5E7EB", elevation: 20,
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 }, zIndex: 9999,
  },
  saveButton: { backgroundColor: "#111", borderRadius: 10, alignItems: "center", paddingHorizontal: 16 },
  saveText: { color: "#fff", fontWeight: "700" },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center" },
  modalCard: {
    width: 320, backgroundColor: "#fff", borderRadius: 20, padding: 28,
    alignItems: "center", shadowColor: "#000", shadowOpacity: 0.15,
    shadowRadius: 16, elevation: 10,
  },
  modalIconCircle: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: "#dcfce7",
    alignItems: "center", justifyContent: "center", marginBottom: 18,
  },
  modalIconCircleError: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: "#fee2e2",
    alignItems: "center", justifyContent: "center", marginBottom: 18,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#16a34a", marginBottom: 8 },
  modalTitleError: { fontSize: 20, fontWeight: "700", color: "#dc2626", marginBottom: 8 },
  modalSubtitle: { fontSize: 14, color: "#6B7280", textAlign: "center", marginBottom: 24, lineHeight: 20 },
  modalButton: { backgroundColor: "#16a34a", paddingVertical: 13, borderRadius: 10, width: "100%", alignItems: "center" },
  modalButtonError: { backgroundColor: "#dc2626", paddingVertical: 13, borderRadius: 10, width: "100%", alignItems: "center" },
  modalButtonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
})