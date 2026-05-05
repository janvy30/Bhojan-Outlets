import { StyleSheet, Text, TouchableOpacity, View } from "react-native";


/* ================================================================
   MANAGER-ONLY ACTIONS
   Actions ONLY MANAGER can toggle — all other roles get a grey block.
================================================================ */

export default function AccessRow({
  moduleName,
  action,
  roles,
  accessState,
  toggleSingleAccess,
  actionsList,
  isGuestRole,
}: {
  moduleName: string
  action: string
  roles: string[]
  accessState: Record<string, Record<string, { allowed: boolean; is_enabled: boolean; is_default: boolean }>>
  toggleSingleAccess: (action: string, role: string) => void
  actionsList: any[]
  isGuestRole: (role: string) => boolean
}) {
  const actionMeta = actionsList.find((a: any) => a.action_name === action)

  return (
    <View style={styles.row}>

      {/* ACTION NAME */}
      <View style={styles.actionColumn}>
        <Text style={styles.actionText}>
          • {action}
        </Text>
      </View>

      {roles.map((role: string) => {

        const data = accessState[action]?.[role];

        if (!data) {
          return <View key={role} style={styles.checkboxContainer} />;
        }

        const actionMeta = actionsList.find(
          (a: any) => a.action_name === action
        );

        const isChecked = data?.allowed;

        // ✅ SAFE DEFAULT DETECTION
        const isDefault =
          data?.is_default === true || data?.is_default === 1;

        // 🚫 BLOCK (PLAN DISABLED)
        if (actionMeta?.is_enabled === false) {
          return (
            <View key={role} style={styles.checkboxContainer}>
              <View style={styles.blockBox} />
            </View>
          );
        }

        const isGuest = isGuestRole(role);

        // 🚫 BLOCK ONLY FOR NON-GUEST
        if (!isGuest && data?.is_default === false) {
          return (
            <View key={role} style={styles.checkboxContainer}>
              <View style={styles.blockBox} />
            </View>
          );
        }

        // ✅ INTERACTIVE CHECKBOX
        return (
          <TouchableOpacity
            key={role}
            style={styles.checkboxContainer}
            onPress={() => toggleSingleAccess(action, role)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.checkbox,
                isChecked && styles.checkboxChecked
              ]}
            >
              {isChecked && <Text style={styles.tick}>✓</Text>}
            </View>
          </TouchableOpacity>
        );
      })}

    </View>
  );
}

const styles = StyleSheet.create({

  row: {
    flexDirection: "row",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#eee",
    alignItems: "center"
  },

  actionColumn: {
    width: 200
  },

  actionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333"
  },

  checkboxContainer: {
    flex: 1,
    alignItems: "center"
  },

  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: "#9ca3af",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff"
  },

  checkboxChecked: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a"
  },

  tick: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700"
  },

  blockBox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#d1d5db"
  }

});