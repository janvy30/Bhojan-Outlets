import { View, Text, StyleSheet, Pressable } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function TableRow({ row, columns, onInfoPress }) {

  return (
    <View style={styles.row}>
      {/* ℹ Info button */}
      <Pressable
        style={styles.infoButton}
        onPress={() => onInfoPress(row)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons
          name="information-circle-outline"
          size={20}
          color="#2563eb"
        />
      </Pressable>

      {/* Table cells */}
      {columns.map((col) => (
        <View key={col.key} style={styles.cell}>
          <Text numberOfLines={1} ellipsizeMode="tail" style={styles.text}>
            {row?.[col.key] ?? "-"}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
  },

  infoButton: {
    width: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  cell: {
    flex: 1,
    minWidth: 5,
    paddingHorizontal: 6,
  },

  text: {
    fontSize: 13,
    color: "#111827",
  },
});