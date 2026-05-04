import { ScrollView, StyleSheet, Text, View } from "react-native"
import UsersRow from "./UsersRow"
import UsersTableHeader from "./UsersTableHeader"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

const formatRole = (role: string) => {
  if (!role) return ""
  return role
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export default function UsersTable({
  users, refresh, search, role, status, page, itemsPerPage = 6
}: any) {
  const { isPhone, isSmallPhone, isTablet, isMobile } = useBreakpoint()

  const mappedUsers = users.map((u: any) => {
    if (!u.role_name) return null
    return {
      id:         u.user_id,
      name:       u.name,
      role: formatRole(u.role_name),
      role_id:    u.role_id,
      phone:      u.phone,
      email:      u.email,
      username:   u.username,
      status:     u.is_active ? "Active" : "Inactive",
      dateJoined: u.date_of_joining,
      lastActive: u.last_active,
      is_guest:         u.is_guest,
      guest_role_label: u.guest_role_label,
      guest_start_at:   u.guest_start_at,
      guest_end_at:     u.guest_end_at,
    }
  }).filter(Boolean)

  const filteredUsers = mappedUsers.filter((user: any) => {
    const searchMatch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.role.toLowerCase().includes(search.toLowerCase())
    const roleMatch   = role   ? user.role.toLowerCase()   === role.toLowerCase()   : true
    const statusMatch = status ? user.status === status : true
    return searchMatch && roleMatch && statusMatch
  })

  const sortedUsers = [...filteredUsers].reverse()
  const startIndex = (page - 1) * itemsPerPage
  const paginatedUsers = sortedUsers.slice(startIndex, startIndex + itemsPerPage)

  if (paginatedUsers.length === 0) {
    return (
      <View style={[styles.emptyBox, { padding: isSmallPhone ? 16 : 20 }]}>
        <Text style={[styles.noData, { fontSize: isSmallPhone ? 13 : 14 }]}>No users found</Text>
      </View>
    )
  }

  // ── PHONE: card list ─────────────────────────────────────────────────────
  if (isPhone) {
  return (
    <View style={[styles.cardList, { gap: isSmallPhone ? 10 : 12, paddingBottom: 90 }]}>
        {paginatedUsers.map((user: any) => (
          <View key={user.id} style={[styles.card, { padding: isSmallPhone ? 12 : 16 }]}>

            <View style={styles.cardTopRow}>
              <Text style={[styles.cardName, { fontSize: isSmallPhone ? 14 : 15 }]}>
                {user.name}
              </Text>
              <Text style={[
                styles.cardStatus,
                user.status === "Active" ? styles.active : styles.inactive,
                { fontSize: isSmallPhone ? 11 : 12 },
              ]}>
                {user.status}
              </Text>
            </View>

            <Text style={[styles.cardDetail, { fontSize: isSmallPhone ? 12 : 13 }]}>
              <Text style={styles.cardLabel}>Role: </Text>{user.role}
            </Text>
            <Text style={[styles.cardDetail, { fontSize: isSmallPhone ? 12 : 13 }]} numberOfLines={1}>
              <Text style={styles.cardLabel}>Email: </Text>{user.email}
            </Text>
            <Text style={[styles.cardDetail, { fontSize: isSmallPhone ? 12 : 13 }]}>
              <Text style={styles.cardLabel}>Phone: </Text>{user.phone || "-"}
            </Text>
            <Text style={[styles.cardDetail, { fontSize: isSmallPhone ? 12 : 13 }]}>
              <Text style={styles.cardLabel}>Joined: </Text>
              {user.dateJoined ? new Date(user.dateJoined).toLocaleDateString("en-GB") : "-"}
            </Text>

            <UsersRow user={user} refresh={refresh} cardMode />
          </View>
        ))}
      </View>
    )
  }

  // ── TABLET / DESKTOP: horizontal scrollable table ────────────────────────
  return (
    <View style={[styles.container, { paddingBottom: 90 }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        style={{ flex: 1 }}
      >
        <View style={[styles.table, { minWidth: isTablet ? 900 : 1100 }]}>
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
  container: {
  flex: 1,
  width: "100%",
},
  table: {
    flex: 1,
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 10,
  },
  noData: { textAlign: "center", color: "#6b7280" },
  emptyBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 12,
  },

  // Mobile cards
  cardList: {},
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 5,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardName: { fontWeight: "700", color: "#111827", flex: 1, marginRight: 8 },
  cardDetail: { color: "#374151" },
  cardLabel: { fontWeight: "600", color: "#6B7280" },
  cardStatus: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    fontWeight: "600",
    flexShrink: 0,
  },
  active:   { backgroundColor: "#D1FAE5", color: "#065F46" },
  inactive: { backgroundColor: "#FEE2E2", color: "#7F1D1D" },
})