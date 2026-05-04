import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

type Props = {
  onAddUser?: () => void
}

export default function UsersHeader({ onAddUser }: Props) {
  const { isSmallPhone, isMobile, isPhone, isTablet } = useBreakpoint()

  const titleSize    = isSmallPhone ? 20 : isMobile ? 22 : isTablet ? 26 : 28
  const subtitleSize = isSmallPhone ? 12 : isMobile ? 13 : 14
  const btnPadH      = isSmallPhone ? 14 : 18
  const btnPadV      = isSmallPhone ? 8 : 10
  const btnFontSize  = isSmallPhone ? 13 : 14

  return (
    <View style={[
      styles.container,
      isPhone && styles.containerPhone,
    ]}>

      <View style={styles.titleContainer}>
        <Text style={[styles.title, { fontSize: titleSize }]}>User Management</Text>
        <Text style={[styles.subtitle, { fontSize: subtitleSize }]}>
          Manage staff members and their access
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          { paddingHorizontal: btnPadH, paddingVertical: btnPadV },
          isPhone && styles.buttonPhone,
        ]}
        activeOpacity={0.8}
        onPress={onAddUser}
      >
        <Text style={[styles.btnText, { fontSize: btnFontSize }]}> Add New User</Text>
      </TouchableOpacity>

    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  containerPhone: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
  },
  titleContainer: {
    flexDirection: "column",
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontWeight: "700",
    color: "#111",
  },
  subtitle: {
    marginTop: 4,
    color: "#6b7280",
  },
  button: {
    backgroundColor: "#2563EB",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexShrink: 0,
  },
  buttonPhone: {
    width: "100%",
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
  },
})