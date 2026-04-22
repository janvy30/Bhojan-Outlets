import { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { MaterialIcons } from "../../ui/icons";

type Props = {
  columns: any[];
  filters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
};

export default function TableHeader({
  columns,
  filters,
  onFilterChange,
}: Props) {
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number; width: number; height: number }>
  >({});

  const handleLayout = (key: string, event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setPositions((current) => ({
      ...current,
      [key]: { x, y, width, height },
    }));
  };

  const toggle = (key: string) => {
    setOpenFilter((current) => (current === key ? null : key));
  };

  const active = openFilter ? positions[openFilter] : null;

  return (
    <View style={{ zIndex: 100 }}>
      <View style={styles.headerRow}>
        <View style={styles.infoHeaderCell} />
        {columns.map((column) => {
          const activeFilter = Boolean(filters[column.key]);

          return (
            <View
              key={column.key}
              style={styles.cell}
              onLayout={(event) => handleLayout(column.key, event)}
            >
              <Text numberOfLines={1} style={styles.label}>
                {column.label}
              </Text>

              <MaterialIcons
                name="unfold-more"
                size={16}
                color="#9ca3af"
                style={{ marginHorizontal: 4 }}
              />

              <Pressable
                onPress={() => toggle(column.key)}
                style={styles.filterBtn}
              >
                <MaterialIcons
                  name="filter-alt"
                  size={15}
                  color={activeFilter ? "#2563eb" : "#9ca3af"}
                />
              </Pressable>
            </View>
          );
        })}
      </View>

      {openFilter && active && (
        <View
          style={[
            styles.pop,
            {
              left: active.x,
              top: active.y + active.height + 6,
              width: Math.max(active.width + 60, 230),
            },
          ]}
        >
          <MaterialIcons
            name="search"
            size={18}
            color="#9ca3af"
            style={{ marginRight: 6 }}
          />

          <TextInput
            autoFocus
            value={filters[openFilter] || ""}
            onChangeText={(value) => onFilterChange(openFilter, value)}
            placeholder={`Filter ${
              columns.find((column) => column.key === openFilter)?.label
            }...`}
            placeholderTextColor="#9ca3af"
            style={styles.input}
            underlineColorAndroid="transparent"
            selectionColor="#2563eb"
          />

          {!!filters[openFilter] && (
            <Pressable
              onPress={() => {
                onFilterChange(openFilter, "");
                setOpenFilter(null);
              }}
              style={styles.clear}
            >
              <MaterialIcons name="close" size={14} color="#6b7280" />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#f9fafb",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    paddingVertical: 12,
  },

  cell: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
  },

  infoHeaderCell: {
    width: 30,
  },

  label: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },

  filterBtn: {
    padding: 3,
  },

  pop: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    margin: 0,
  },

  clear: {
    marginLeft: 8,
    backgroundColor: "#e5e7eb",
    borderRadius: 999,
    padding: 5,
  },
});
