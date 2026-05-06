import AsyncStorage from "@react-native-async-storage/async-storage"
import { useEffect, useState } from "react"
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native"

import AccessCards from "../../components/client/access/AccessCards"
import AccessTable from "../../components/client/access/AccessTable"
import BASE_URL from "../../config/api"
import { authFetch } from "../../utils/authFetch"
import { getSelectedOutlet } from "../../utils/outletStore";
import { useBreakpoint } from "../../hooks/usebreakpoint"

/* ================================
   ROLE NORMALIZER
================================ */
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

  const {
    isSmallPhone, isMobile, isPhone, isTablet, isLargeTablet, isDesktop,
    spacing,
  } = useBreakpoint()

  const { width } = useWindowDimensions()

  const [accessState, setAccessState] = useState<any>({})
  const [outletKey, setOutletKey] = useState("");
  const [roles, setRoles] = useState<any[]>([])
  const [actionsList, setActionsList] = useState<any[]>([])
  const [roleGroups, setRoleGroups] = useState<any>({})
  const [groupNames, setGroupNames] = useState<string[]>([])

  /* 🔥 ADD THIS EXACTLY HERE */
useEffect(() => {
  const interval = setInterval(() => {
    const outlet = getSelectedOutlet();
    const newKey = outlet?.client_id || "";

    setOutletKey((prev) => {
      if (prev !== newKey) {
        console.log("🔥 Outlet changed → AccessScreen:", newKey);
        return newKey;
      }
      return prev;
    });
  }, 300);

  return () => clearInterval(interval);
}, []);

  /* ================================
     BUILD ROLE GROUPS
  ================================= */
  const buildRoleGroups = (roles: any[]) => {
    const map: any = {}

    setRoleGroups({})
    setGroupNames([])

    roles.forEach((role) => {
      const group = normalizeRole(role.role_name)

      // EXCLUDE ADMIN
      if (group === "ADMIN") return

      if (!map[group]) {
        map[group] = []
      }

      map[group].push(role)
    })

    Object.keys(map).forEach((key) => {
      if (!map[key] || map[key].length === 0) {
        delete map[key]
      }
    })

    setRoleGroups(map)
    setGroupNames(Object.keys(map))
  }

  /* ================================
     LOAD PERMISSIONS AFTER ROLES + ACTIONS READY
  ================================= */
  useEffect(() => {
  if (
    roles.length > 0 &&
    groupNames.length > 0 &&
    actionsList.length > 0 &&
    outletKey
  ) {
    loadExistingPermissions();
  }
}, [roles, groupNames, actionsList, outletKey]);

  /* ================================
     FETCH ROLES
  ================================= */
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const token = await AsyncStorage.getItem("accessToken")

        if (!token) {
          console.log("TOKEN MISSING")
          return
        }

        const res = await authFetch(`${BASE_URL}/roles`)
        const json = await res.json()
        const fetchedRoles = json.data || []

        console.log("ROLES FROM API:", fetchedRoles)

        setRoles(fetchedRoles)
        buildRoleGroups(fetchedRoles)

      } catch (err) {
        console.log("ROLES FETCH ERROR:", err)
      }
    }

    fetchRoles()
  }, [outletKey])

  /* ================================
   FETCH PLAN-BASED ACTIONS
  ================================ */
  useEffect(() => {
    const fetchActions = async () => {
      try {
        const res = await authFetch(`${BASE_URL}/permissions/plan-actions`)
        const json = await res.json()
        const actions = json.data || []

        console.log("PLAN ACTIONS:", actions)
        setActionsList(actions)

      } catch (err) {
        console.log("PLAN ACTIONS FETCH ERROR:", err)
      }
    }
    fetchActions()
  }, [outletKey])


  /* ================================
     LOAD EXISTING PERMISSIONS

     BUG FIX: was `initial[action.action_name][group] || p.allowed`
     This evaluates the OR but never ASSIGNS the result back.
     So every checkbox always loaded as `false` after save.

     FIX: `initial[action.action_name][group] = initial[...][group] || p.allowed`
  ================================= */
  const loadExistingPermissions = async () => {
  try {
    const initial: any = {}

    // INIT ALL ACTIONS x GROUPS
    actionsList.forEach((action: any) => {
      initial[action.action_name] = {}

      groupNames.forEach((group: string) => {

        const isGuest = group?.toUpperCase().includes("GUEST")

        initial[action.action_name][group] = {
          allowed: false,

          // ✅ allow interaction for Guest
          is_enabled: true,

          // ✅ CRITICAL: prevent blocking for Guest only
          is_default: isGuest ? true : false
        }
      })
    })

      // FETCH PERMISSIONS FOR EACH ROLE
      for (const role of roles) {

        if (normalizeRole(role.role_name) === "ADMIN") continue

        const res = await authFetch(
          `${BASE_URL}/permissions/by-role/${role.role_id}`
        )

        const json = await res.json()
        const perms = json.data || []

        const groupMap: any = {};

// STEP 1: build group aggregation
perms.forEach((p: any) => {
  const action = actionsList.find(
    (a: any) => a.action_id === p.action_id
  );

  if (!action || !action.action_id) {
    console.log("INVALID ACTION:", action);
    return;
  }

  const group = normalizeRole(role.role_name);
  if (group === "ADMIN") return;

  if (!groupMap[action.action_name]) {
    groupMap[action.action_name] = {};
  }

  if (!groupMap[action.action_name][group]) {
    groupMap[action.action_name][group] = {
      allowed: false,
      is_enabled: false,
      is_default: false
    };
  }

  const current = groupMap[action.action_name][group];

  groupMap[action.action_name][group] = {
    allowed: current.allowed || (p.allowed === true),
    is_enabled: current.is_enabled || (p.is_enabled === true),
    is_default: current.is_default || (p.is_default === true)
  };
});

// STEP 2: assign once (NO overwrite loop)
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

  /* ================================
     SAVE PERMISSIONS

     BUG FIX: was only pushing entries when `allowed: true`.
     De-selected (false) actions were never sent to backend,
     so the backend never got told to revoke them — they stayed
     allowed forever.

     FIX: always push ALL action+role combos with their current
     true OR false value so the backend can correctly upsert everything.
  ================================= */
  const handleSavePermissions = async () => {
  try {
    const token = await AsyncStorage.getItem("accessToken");

    if (!token) {
      console.log("TOKEN MISSING");
      return;
    }

    const payload: any[] = [];

    Object.keys(accessState).forEach((actionName) => {

      const action = actionsList.find(
        (a) => a.action_name === actionName
      );

      if (!action) {
        console.log("ACTION NOT FOUND:", actionName);
        return;
      }

      Object.keys(roleGroups).forEach((groupName) => {

        const rolesInGroup = roleGroups[groupName];
        const data = accessState[actionName]?.[groupName];

        if (!data) return;

        // CLEAN BOOLEAN VALUES
        const allowed = data.allowed === true;
        const is_enabled = data.is_enabled === true;
        const is_default = data.is_default === true;

        // SINGLE LOOP ONLY (NO NESTED LOOP)
        rolesInGroup.forEach((roleObj: any) => {

          if (!roleObj.role_id) {
            console.log("INVALID ROLE:", roleObj);
            return;
          }
          payload.push({
            role_id: roleObj.role_id,
            action_id: action.action_id,
            allowed,
            is_enabled,
            is_default
          });
        });

      });

    });

    // DEBUG (VERY IMPORTANT)
    console.log("FINAL PAYLOAD:", payload);

    const res = await authFetch(`${BASE_URL}/permissions/save`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ permissions: payload })
    });

    const json = await res.json();

    if (json.success) {
      if (Platform.OS === "web") {
        alert("Permissions saved");
      } else {
        Alert.alert("Success", "Permissions saved");
      }
      await loadExistingPermissions();
    } else {
      if (Platform.OS === "web") {
        alert("Save failed: " + json.message);
      } else {
        Alert.alert("Save failed", json.message || "Unable to save permissions");
      }
    }

  } catch (err) {
    console.log("SAVE ERROR:", err);
  }
};


  // Responsive values
  const padH       = isSmallPhone ? 14 : isMobile ? 16 : 24
  const padT       = isSmallPhone ? 10 : 12
  const titleSize  = isSmallPhone ? 20 : isMobile ? 22 : 26
  const subSize    = isSmallPhone ? 12 : 14
  const savePad    = isSmallPhone ? 12 : 14
  const saveFontSz = isSmallPhone ? 13 : 15

  /* ================================
     RENDER
  ================================= */
  return (
    // ROOT: fills all available space, no scrolling at this level
    <View style={styles.root}>

      {/* ── FIXED TOP SECTION (header + stat cards) ── */}
      <View style={[styles.topSection, { paddingHorizontal: padH, paddingTop: padT }]}>
        <View style={[styles.header, { marginBottom: isSmallPhone ? 10 : 12 }]}>
          <Text style={[styles.title, { fontSize: titleSize }]}>
            Access Control
          </Text>
          <Text style={[styles.subtitle, { fontSize: subSize }]}>
            Manage permissions locally
          </Text>
        </View>

        {/* Stat cards — always visible, never scrolls away */}
        <AccessCards accessState={accessState} total={actionsList.length} />
      </View>

      {/* ── SCROLLABLE TABLE — takes remaining space between top and footer ── */}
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

      {/* ── FIXED FOOTER ── */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, { paddingVertical: savePad }]}
          onPress={handleSavePermissions}
        >
          <Text style={[styles.saveText, { fontSize: saveFontSz }]}>
            Save Permissions
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  )
}

/* ================================
   STYLES
================================ */
const styles = StyleSheet.create({
  /**
   * Root fills the entire screen given by the navigator.
   * flex:1 + no overflow means it never grows beyond the viewport.
   */
  root: {
    flex: 1,
    backgroundColor: "#f5f7fb",
  },

  /**
   * Top section is sized by its content (no flex).
   * It stays pinned at the top on every device.
   */
  topSection: {
    paddingBottom: 8,
    backgroundColor: "#f5f7fb",
    // subtle shadow so it feels elevated above the scrolling table
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 10,
  },

  header: {},

  title: {
    fontWeight: "700",
    color: "#111",
  },

  subtitle: {
    color: "#666",
    marginTop: 4,
  },

  /**
   * Table area: flex:1 so it fills ALL remaining space between
   * topSection and footer — on every device size.
   */
  tableArea: {
    flex: 1,
    overflow: "hidden",
    marginHorizontal: 0,
  },

  tableBox: {
    flex: 1,
    backgroundColor: "#fff",
    overflow: "hidden",
  },

  /**
   * Footer is always at the bottom.
   * We avoid position:fixed/absolute so it participates in
   * the flex column and never overlaps content on any device.
   */
  footer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    // elevation for Android
    elevation: 20,
    // shadow for iOS / web
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    zIndex: 9999,
  },

  saveButton: {
    backgroundColor: "#111",
    borderRadius: 10,
    alignItems: "center",
    paddingHorizontal: 16,
  },

  saveText: {
    color: "#fff",
    fontWeight: "700",
  },
})
