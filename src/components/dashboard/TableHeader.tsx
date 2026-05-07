import { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

const COLUMN_WIDTH = 120;
const INFO_WIDTH = 36;

function IconUnfoldMore({ size = 13, color = "#9ca3af" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3l4 4H8l4-4zM12 21l-4-4h8l-4 4z" fill={color} />
    </Svg>
  );
}

function IconFilter({ size = 12, color = "#9ca3af" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconSearch({ size = 15, color = "#9ca3af" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconClose({ size = 12, color = "#6b7280" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

type Props = {
  columns: any[];
  filters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
};

export default function TableHeader({ columns, filters, onFilterChange }: Props) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [tempFilterValue, setTempFilterValue] = useState<string>("");
  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number; width: number; height: number }>
  >({});

  const handleLayout = (key: string, event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setPositions((current) => ({ ...current, [key]: { x, y, width, height } }));
  };

  const toggle = (key: string) => {
    if (openFilter === key) {
      setOpenFilter(null);
      setTempFilterValue("");
    } else {
      setOpenFilter(key);
      setTempFilterValue(filters[key] || "");
    }
  };

  const handleApply = () => {
    if (openFilter) {
      onFilterChange(openFilter, tempFilterValue);
      setOpenFilter(null);
      setTempFilterValue("");
    }
  };

  const handleClear = () => {
    if (openFilter) {
      setTempFilterValue("");
      onFilterChange(openFilter, "");
      setOpenFilter(null);
    }
  };

  const active = openFilter ? positions[openFilter] : null;

  return (
    <View style={{ zIndex: 100 }}>
      <View style={[styles.headerRow, isTablet && styles.headerRowTablet]}>
        {/* Info column spacer */}
        <View style={styles.infoHeaderCell} />

        {columns.map((column) => {
          const activeFilter = Boolean(filters[column.key]);

          return (
            <View
              key={column.key}
              style={[
                styles.cell,
                isDesktop && styles.cellDesktop,
              ]}
              onLayout={(event) => handleLayout(column.key, event)}
            >
              <Text
                numberOfLines={1}
                style={[styles.label, isTablet && styles.labelTablet]}
              >
                {column.label}
              </Text>
              
              <View style={styles.iconGroup}>
                <IconUnfoldMore size={isTablet ? 14 : 12} color="#9ca3af" />
                <Pressable
                  onPress={() => toggle(column.key)}
                  style={styles.filterBtn}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <IconFilter
                    size={isTablet ? 13 : 11}
                    color={activeFilter ? "#2563eb" : "#9ca3af"}
                  />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      {openFilter && active && (
        <View
          style={[
            styles.pop,
            {
              left: Math.max(0, active.x),
              top: active.y + active.height + 8,
              width: Math.max(active.width + 40, 200),
              maxWidth: width - 24,
            },
          ]}
        >
          <IconSearch size={isTablet ? 16 : 14} color="#9ca3af" />
          <TextInput
            autoFocus
            value={tempFilterValue}
            onChangeText={setTempFilterValue}
            placeholder={`Filter...`}
            placeholderTextColor="#9ca3af"
            style={[styles.input, isTablet && styles.inputTablet]}
            underlineColorAndroid="transparent"
            selectionColor="#2563eb"
            onSubmitEditing={handleApply}
          />
          <View style={styles.buttonContainer}>
            <Pressable onPress={handleClear} style={[styles.button, styles.clearButton]}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
            <Pressable onPress={handleApply} style={[styles.button, styles.applyButton]}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </Pressable>
          </View>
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
    paddingVertical: 6,
    flexShrink: 0,
    alignItems: "center",
  },
  headerRowTablet: {
    paddingVertical: 8,
  },
  infoHeaderCell: {
    width: INFO_WIDTH,
    minWidth: INFO_WIDTH,
    maxWidth: INFO_WIDTH,
    flexShrink: 0,
    flexGrow: 0,
  },
  cell: {
    minWidth: COLUMN_WIDTH,
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 6,
  },
  cellDesktop: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: COLUMN_WIDTH,
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    flex: 1,
  },
  labelTablet: {
    fontSize: 13,
  },
  iconGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterBtn: {
    padding: 2,
  },
  pop: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 42,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 20,
    gap: 6,
    zIndex: 999,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    margin: 0,
  },
  inputTablet: {
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 6,
  },
  button: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  clearButton: {
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  clearButtonText: {
    fontSize: 11,
    color: "#6b7280",
    fontWeight: "500",
  },
  applyButton: {
    backgroundColor: "#2563eb",
  },
  applyButtonText: {
    fontSize: 11,
    color: "#ffffff",
    fontWeight: "500",
  },
});