import { View, Text, StyleSheet } from "react-native";

interface Props {
  title: string;
  value: number;
  subtitle?: string;
  highlight?: "success" | "danger" | "default";
}

export default function StatCard({
  title,
  value,
  subtitle,
  highlight = "default",
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <Text
        style={[
          styles.value,
          highlight === "success" && { color: "#16a34a" },
          highlight === "danger" && { color: "#dc2626" },
        ]}
      >
        {value}
      </Text>

      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 160,
    maxWidth: "100%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    margin: 6,
    elevation: 2,
  },
  title: {
    fontSize: 14,
    color: "#6b7280",
  },
  value: {
    fontSize: 26,
    fontWeight: "bold",
    marginVertical: 4,
  },
  subtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
});
