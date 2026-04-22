import { StyleSheet, Text, TouchableOpacity, View } from "react-native"

export default function ClientHeader({
  title,
  onMenuPress
}: {
  title: string
  onMenuPress?: () => void
}) {

  return (
    <View style={styles.header}>

      {/*   REAL MENU ICON (NO LIBRARY) */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={onMenuPress}
        activeOpacity={0.7}
      >
        <Text style={styles.menuIcon}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.title}>
        {title}
      </Text>

    </View>
  )
}

const styles = StyleSheet.create({

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20
  },

  menuButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8
  },

  /*   THIS IS YOUR ICON NOW */
  menuIcon: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111"
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginLeft: 12
  }

})