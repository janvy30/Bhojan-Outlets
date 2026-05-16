import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import ProfileDropdown from "../common/ProfileDropdown"
export default function ClientHeader({
  title,
  onMenuPress
}: {
  title: string
  onMenuPress?: () => void
}) {

   return (
    <View style={styles.header}>

      <TouchableOpacity
        style={styles.menuButton}
        onPress={onMenuPress}
        activeOpacity={0.7}
      >
        <Text style={styles.menuIcon}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.rightSlot}>
        <ProfileDropdown />
      </View>

    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    zIndex: 9999,
    overflow: "visible",
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  menuIcon: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111"
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 12,
  },
  rightSlot: {
    zIndex: 9999,
    overflow: "visible",
  },
})