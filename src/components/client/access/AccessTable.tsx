import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import AccessRow from "./AccessRow";

/* ================================
   COMPONENT
================================ */

export default function AccessTable({
  accessState,
  setAccessState,
  rolesFromDB,
  actionsList
}: any) {
  const { width } = useWindowDimensions();

  type ModuleGroup = {
    name: string;
    actions: string[];
  };

  if (!rolesFromDB || rolesFromDB.length === 0) {
    return (
      <View style={styles.container}>
        <Text>No roles found</Text>
      </View>
    );
  }

  if (!actionsList || actionsList.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Loading actions...</Text>
      </View>
    );
  }

  const roleNames = rolesFromDB;
  const minTableWidth = Math.max(200 + roleNames.length * 120, width - 48);

  const modules = Object.values(
    (actionsList || []).reduce((acc: any, action: any) => {
      if (!acc[action.module_name]) {
        acc[action.module_name] = {
          name: action.module_name,
          actions: []
        };
      }

      acc[action.module_name].actions.push(action.action_name);
      return acc;
    }, {})
  ) as ModuleGroup[];

  /* ================================
     TOGGLE
  ================================= */

  const toggleSingleAccess = (action: string, role: string) => {
    setAccessState((prev: any) => {
      const updated = { ...prev };
      const current = updated[action]?.[role];

      if (!current) return prev;

      const actionMeta = actionsList.find(
        (a: any) => a.action_name === action
      );

      if (actionMeta?.is_enabled === false) return prev;

      updated[action] = {
        ...updated[action],
        [role]: {
          ...current,
          allowed: !current.allowed
        }
      };

      return updated;
    });
  };

  /* ================================
     RENDER
  ================================= */

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={[styles.wrapper, { minWidth: minTableWidth }]}>

        <View style={styles.headerRow}>
        <Text style={styles.headerAction}>Actions</Text>

        {roleNames.map((role: string) => (
          <View key={role} style={styles.roleHeaderBox}>
            <Text style={styles.headerRole}>{role}</Text>
          </View>
        ))}
        </View>

      {/* SCROLL ONLY ROWS */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >
          {modules.map((module: ModuleGroup) => (
            <View key={module.name} style={styles.moduleSection}>

              <Text style={styles.moduleTitle}>{module.name}</Text>

              {module.actions.map((action: string) => (
                <AccessRow
                  key={action}
                  moduleName={module.name}
                  action={action}
                  roles={roleNames}
                  accessState={accessState}
                  toggleSingleAccess={toggleSingleAccess}
                  actionsList={actionsList}
                  isGuestRole={(role: string) => role.toUpperCase().includes("GUEST")}
                />
              ))}

            </View>
          ))}
        </ScrollView>

      </View>
    </ScrollView>
  );
}

/* ================================
   STYLES
================================ */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },

  /* MAIN WRAPPER */
  wrapper: {
    flex: 1,
    height: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2
  },

  /* FIXED HEADER */
  headerRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#eee",
    padding: 12,
    backgroundColor: "#fff"
  },

  headerAction: {
    width: 200,
    fontWeight: "700",
    fontSize: 14
  },

  roleHeaderBox: {
    flex: 1,
    alignItems: "center"
  },

  headerRole: {
    fontWeight: "700",
    fontSize: 13
  },

  /* SCROLL AREA */
  scrollArea: {
    flex: 1
  },

  scrollContent: {
    paddingBottom: 20
  },

  moduleSection: {
    paddingHorizontal: 12,
    marginBottom: 16
  },

  moduleTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginVertical: 10,
    color: "#111"
  }

});