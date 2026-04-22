import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native";

export default function DashboardHeader({ onCustomize, navigation }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const handleAddClient = () => {
    navigation.navigate("ClientOnboarding");
  };

  return (
    <View style={[styles.container, isMobile && styles.containerMobile]}>

      <View style={[styles.actions, isMobile && styles.actionsMobile]}>

        <Pressable
          style={({ pressed }) => [
            styles.customBtn,
            isMobile && styles.btnFull,
            pressed && styles.btnPressed,
          ]}
          onPress={() => onCustomize?.()}
        >
          <Text style={styles.customIcon}>⇅</Text>
          <Text style={styles.customText}>Customize Columns</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.addBtn,
            isMobile && styles.btnFull,
            pressed && styles.btnPressed,
          ]}
          onPress={handleAddClient}
        >
          <Text style={styles.addText}>+ Add New Client</Text>
        </Pressable>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    justifyContent: "space-between", // ✅ FIXED
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 8, // ✅ prevents edge sticking
  },

  containerMobile: {
    justifyContent: "flex-start",
    paddingHorizontal: 0,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },

  actionsMobile: {
    flexDirection: "column",
    width: "100%",
    gap: 8,
  },

  customBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },

  addBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },

  btnFull: {
    width: "100%",
  },

  customIcon: { fontSize: 13, color: "#374151" },
  customText: { fontSize: 14, color: "#374151", fontWeight: "500" },
  addText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
  btnPressed: { opacity: 0.7 },
});