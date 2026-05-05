import { StyleSheet, Text, View } from "react-native"

/* ================================
   ROLE COLORS (DYNAMIC SAFE)
================================ */

const roleColors: any = {
  MANAGER: "#a855f7",
  CASHIER: "#22c55e",
  CAPTAIN: "#f59e0b",
  CHEF: "#ef4444",
  "STORE KEEPER": "#6366f1",
  GUEST: "#64748b",
}

/* ================================
   COMPONENT
================================ */
export default function AccessCards({ accessState, total }: {
  accessState: Record<string, Record<string, { allowed: boolean }>>
  total:       number
}) {

  /* ================================
     COUNT ENABLED ACTIONS
  ================================= */
  const getRoleCount = (group: string): number => {

    if (!accessState) return 0;

    return Object.values(accessState).filter((action: any) => {
      return action?.[group]?.allowed === true;
    }).length;

  };

  /* ================================
     EXTRACT ROLES DYNAMICALLY
  ================================= */

  const roleGroups: string[] = accessState
    ? Object.keys(Object.values(accessState)[0] || {})
    : []

  return (

    <View style={styles.container}>

      {/* ADMIN CARD */}
      <View style={[styles.card, styles.admin]}>
        <Text style={styles.cardLabel}>Admin Access</Text>
        <Text style={styles.cardValue}>Full</Text>
      </View>

      {/* DYNAMIC ROLE CARDS */}
      {roleGroups.map((group) => {

        const count = getRoleCount(group)

        return (

          <View
            key={group}
            style={[
              styles.card,
              {
                borderLeftWidth: 4,
                borderLeftColor: roleColors[group] || "#999"
              }
            ]}
          >

            <Text style={styles.cardLabel}>{group}</Text>

            <Text style={styles.cardValue}>
              {count}/{total}
            </Text>

          </View>

        )

      })}

    </View>

  )
}

/* ================================
   STYLES
================================ */

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 18
  },

  card: {
    minWidth: 180,
    flexGrow: 1,
    padding: 18,
    borderRadius: 12,
    backgroundColor: "#ffffff",

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3
  },

  admin: {
    borderLeftWidth: 4,
    borderLeftColor: "#3b82f6"
  },

  cardLabel: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500"
  },

  cardValue: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 6,
    color: "#111"
  }

})