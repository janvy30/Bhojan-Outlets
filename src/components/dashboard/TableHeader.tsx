import { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

const COLUMN_WIDTH = 140;
const INFO_WIDTH = 40;

function IconUnfoldMore({ size = 16, color = "#9ca3af" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3l4 4H8l4-4zM12 21l-4-4h8l-4 4z" fill={color} />
    </Svg>
  );
}

function IconFilter({ size = 15, color = "#9ca3af" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconSearch({ size = 18, color = "#9ca3af" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconClose({ size = 14, color = "#6b7280" }: { size?: number; color?: string }) {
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
  const isDesktopLarge = width >= 1280;

  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number; width: number; height: number }>
  >({});

  const handleLayout = (key: string, event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setPositions((current) => ({ ...current, [key]: { x, y, width, height } }));
  };

  const toggle = (key: string) => {
    setOpenFilter((current) => (current === key ? null : key));
  };

  const active = openFilter ? positions[openFilter] : null;
  const popupMinWidth = isDesktopLarge ? 260 : isTablet ? 220 : 200;

  return (
    <View style={{ zIndex: 100 }}>
      <View style={[styles.headerRow, isTablet && styles.headerRowTablet]}>
        <View style={styles.infoHeaderCell} />

        {columns.map((column) => {
          const activeFilter = Boolean(filters[column.key]);

          return (
            <View
              key={column.key}
              style={[
                styles.cell,
                isDesktop && styles.cellDesktop,
                isTablet && styles.cellTablet,
              ]}
              onLayout={(event) => handleLayout(column.key, event)}
            >
              <View style={styles.leftSection}>
                <Text
                  numberOfLines={1}
                  style={[styles.label, isTablet && styles.labelTablet]}
                >
                  {column.label}
                </Text>
              </View>

              <View style={styles.rightSection}>
                <IconUnfoldMore size={isTablet ? 17 : 15} color="#9ca3af" />
                
                <Pressable
                  onPress={() => toggle(column.key)}
                  style={styles.filterBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <IconFilter
                    size={isTablet ? 16 : 14}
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
              top: active.y + active.height + 12,
              width: Math.max(active.width + 60, popupMinWidth),
              maxWidth: width - 24,
            },
          ]}
        >
          <IconSearch size={isTablet ? 20 : 17} color="#9ca3af" />
          <TextInput
            autoFocus
            value={filters[openFilter] || ""}
            onChangeText={(value) => onFilterChange(openFilter, value)}
            placeholder={`Filter ${columns.find((column) => column.key === openFilter)?.label}...`}
            placeholderTextColor="#9ca3af"
            style={[styles.input, isTablet && styles.inputTablet]}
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
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <IconClose size={isTablet ? 15 : 13} color="#6b7280" />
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
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  cellDesktop: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: COLUMN_WIDTH,
    flexShrink: 0,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  cellTablet: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
  },
  labelTablet: {
    fontSize: 13,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
    justifyContent: "center",
  },
  rightSection: {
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
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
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
  clear: {
    marginLeft: 4,
    backgroundColor: "#e5e7eb",
    borderRadius: 999,
    padding: 4,
  },
});