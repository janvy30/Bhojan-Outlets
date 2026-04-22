import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native"
import UsersRow from "./UsersRow"
import UsersTableHeader from "./UsersTableHeader"

export default function UsersTable({
  users, refresh, search, role, status, page, itemsPerPage = 6
}: any) {
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  const mappedUsers = users.map((u: any) => {
    if (!u.role_name) return null
    return {
      id:         u.user_id,
      name:       u.name,
      role:       u.role_name,
      role_id:    u.role_id,
      phone:      u.phone,
      email:      u.email,
      username:   u.username,
      status:     u.is_active ? "Active" : "Inactive",
      dateJoined: u.date_of_joining,
      lastActive: u.last_active,
    }
  }).filter(Boolean)

  const filteredUsers = mappedUsers.filter((user: any) => {
    const searchMatch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.role.toLowerCase().includes(search.toLowerCase())
    const roleMatch   = role   ? user.role   === role   : true
    const statusMatch = status ? user.status === status : true
    return searchMatch && roleMatch && statusMatch
  })

  const sortedUsers = [...filteredUsers].reverse()
  const startIndex = (page - 1) * itemsPerPage
  const paginatedUsers = sortedUsers.slice(startIndex, startIndex + itemsPerPage)

  if (paginatedUsers.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.noData}>No users found</Text>
      </View>
    )
  }

  // ── MOBILE: card list ────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <View style={styles.cardList}>
        {paginatedUsers.map((user: any) => (
          <View key={user.id} style={styles.card}>

            <View style={styles.cardTopRow}>
              <Text style={styles.cardName}>{user.name}</Text>
              <Text style={[
                styles.cardStatus,
                user.status === "Active" ? styles.active : styles.inactive
              ]}>
                {user.status}
              </Text>
            </View>

            <Text style={styles.cardDetail}>
              <Text style={styles.cardLabel}>Role: </Text>{user.role}
            </Text>
            <Text style={styles.cardDetail}>
              <Text style={styles.cardLabel}>Email: </Text>{user.email}
            </Text>
            <Text style={styles.cardDetail}>
              <Text style={styles.cardLabel}>Phone: </Text>{user.phone || "-"}
            </Text>

            {/* reuse the same row actions (edit/delete/toggle) */}
            <UsersRow user={user} refresh={refresh} cardMode />
          </View>
        ))}
      </View>
    )
  }

  // ── DESKTOP: full horizontal table ───────────────────────────────────────
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={styles.table}>
          <UsersTableHeader />
          {paginatedUsers.map((user: any) => (
            <UsersRow key={user.id} user={user} refresh={refresh} />
          ))}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  table: {
    flex: 1,
    width: "100%",
    minWidth: 1100,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 10,
  },
  noData: { padding: 20, textAlign: "center", color: "#6b7280" },
  emptyBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 12,
  },

  // ── Mobile cards ──
  cardList: { gap: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardName: { fontSize: 15, fontWeight: "700", color: "#111827" },
  cardDetail: { fontSize: 13, color: "#374151" },
  cardLabel: { fontWeight: "600", color: "#6B7280" },
  cardStatus: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: "600",
  },
  active:   { backgroundColor: "#D1FAE5", color: "#065F46" },
  inactive: { backgroundColor: "#FEE2E2", color: "#7F1D1D" },
})