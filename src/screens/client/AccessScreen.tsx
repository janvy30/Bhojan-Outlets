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
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  const [accessState, setAccessState] = useState<any>({})
  const [roles, setRoles] = useState<any[]>([])
  const [actionsList, setActionsList] = useState<any[]>([])
  const [roleGroups, setRoleGroups] = useState<any>({})
  const [groupNames, setGroupNames] = useState<string[]>([])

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
      actionsList.length > 0
    ) {
      loadExistingPermissions()
    }
  }, [roles, groupNames, actionsList])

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
  }, [])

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
  }, [])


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

      // INIT ALL ACTIONS x GROUPS as false
      actionsList.forEach((action: any) => {
        initial[action.action_name] = {}

        groupNames.forEach((group: string) => {
          initial[action.action_name][group] = {
            allowed: false,
            is_enabled: false,
            is_default: false
          };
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

  /* ================================
     RENDER
  ================================= */
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isMobile && styles.mobileContent]}
      showsVerticalScrollIndicator={false}
    >

      <View style={styles.header}>
        <Text style={styles.title}>Access Control</Text>
        <Text style={styles.subtitle}>
          Manage permissions locally
        </Text>
      </View>

      <AccessCards
        accessState={accessState}
        total={actionsList.length}
      />

      <View style={styles.tableContainer}>
        <View style={[styles.tableBox, isMobile && styles.tableBoxMobile]}>
          <AccessTable
            accessState={accessState}
            setAccessState={setAccessState}
            rolesFromDB={groupNames}
            actionsList={actionsList}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSavePermissions}
      >
        <Text style={styles.saveText}>Save Permissions</Text>
      </TouchableOpacity>

    </ScrollView>
  )
}

/* ================================
   STYLES
================================ */
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#f6f7fb"
  },

  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  mobileContent: {
    paddingHorizontal: 16,
  },

  header: {
    marginBottom: 14
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111"
  },

  subtitle: {
    color: "#666",
    fontSize: 14,
    marginTop: 4
  },

  tableContainer: {
  flex: 1,
  marginTop: 10
},

tableBox: {
  height: 420,
  borderRadius: 12,
  overflow: "hidden",
  backgroundColor: "#fff"
},
tableBoxMobile: {
  height: 520,
},
  saveButton: {
    backgroundColor: "#111",
    padding: 14,
    borderRadius: 10,
    marginTop: 12
  },

  saveText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700"
  }

})
