import { View, Text, Pressable, StyleSheet, LayoutAnimation, Platform, UIManager } from "react-native";
import { Ionicons } from "../../ui/icons";
import { useEffect } from "react";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function Accordion({
  title,
  children,
  isOpen,
  onToggle,
  hasError,
}: any) {

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  return (
    <View
      style={[
        styles.container,
        hasError && { borderWidth: 2, borderColor: "red" },
      ]}
    >
      <Pressable style={styles.header} onPress={handleToggle}>
        <Text style={[styles.title, hasError && { color: "red" }]}>
          {title}
        </Text>

        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={20}
          color="#333"
        />
      </Pressable>

      {isOpen && <View style={styles.body}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
    elevation: 2,
  },
  header: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  body: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
});
