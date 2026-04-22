import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native"

type Props = {
  onAddUser?: () => void
}

export default function UsersHeader({ onAddUser }: Props) {
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  return (
    <View style={[styles.container, isMobile && styles.containerMobile]}>

      {/* Left Side Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>User Management</Text>
        <Text style={styles.subtitle}>
          Manage staff members and their access
        </Text>
      </View>

      {/* Add User Button */}
      <TouchableOpacity
        style={[styles.button, isMobile && styles.buttonMobile]}
        activeOpacity={0.8}
        onPress={onAddUser}
      >
        <Text style={styles.btnText}>+ Add New User</Text>
      </TouchableOpacity>

    </View>
  )
}

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20
  },
  containerMobile: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
  },

  titleContainer: {
    flexDirection: "column"
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111"
  },

  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#6b7280"
  },

  button: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  buttonMobile: {
    width: "100%",
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600"
  }

})
