import { View, Text, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

export const COLUMN_WIDTH = 120;
export const INFO_WIDTH = 36;

function IconInfoCircle({ size = 16, color = "#2563eb" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 16v-4M12 8h.01" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const formatCellData = (value: any, columnKey: string): string => {
  if (value === null || value === undefined) return "-";
  let stringValue = String(value).trim();
  
  if (columnKey.toLowerCase().includes("status")) {
    if (stringValue.toLowerCase() === "active") return "Active";
    if (stringValue.toLowerCase() === "inactive") return "Inactive";
    return stringValue.charAt(0).toUpperCase() + stringValue.slice(1).toLowerCase();
  }
  
  if (columnKey.toLowerCase().includes("subscribe") || columnKey.toLowerCase().includes("plan")) {
    if (stringValue.toLowerCase().startsWith("enterpri")) return "Enterprise";
    if (stringValue.toLowerCase() === "basic") return "Basic";
    if (stringValue.toLowerCase() === "pro") return "Pro";
    return stringValue.charAt(0).toUpperCase() + stringValue.slice(1).toLowerCase();
  }
  
  if (columnKey.toLowerCase().includes("email")) {
    return stringValue.toLowerCase();
  }
  
  if (columnKey.toLowerCase().includes("phone")) {
    const digits = stringValue.replace(/\D/g, '');
    if (digits.length === 10 && !stringValue.includes('+')) {
      return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    }
    return stringValue;
  }
  
  return stringValue;
};

export default function TableRow({ row, columns, onInfoPress }) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  return (
    <View style={[styles.row, isTablet && styles.rowTablet]}>
      <Pressable
        style={styles.infoButton}
        onPress={() => onInfoPress(row)}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <IconInfoCircle size={isTablet ? 16 : 14} color="#2563eb" />
      </Pressable>

      {columns.map((col) => {
        const formattedValue = formatCellData(row?.[col.key], col.key);
        
        return (
          <View
            key={col.key}
            style={[
              styles.cell,
              isDesktop && styles.cellDesktop,
            ]}
          >
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[
                styles.text,
                isTablet && styles.textTablet,
                (col.key.toLowerCase().includes("status")) && 
                formattedValue.toLowerCase() === "active" && styles.activeText,
                (col.key.toLowerCase().includes("status")) && 
                formattedValue.toLowerCase() === "inactive" && styles.inactiveText,
              ]}
            >
              {formattedValue}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#f3f4f6",
    flexShrink: 0,
    backgroundColor: "#ffffff",
  },
  rowTablet: {
    paddingVertical: 10,
  },
  infoButton: {
    width: INFO_WIDTH,
    minWidth: INFO_WIDTH,
    maxWidth: INFO_WIDTH,
    flexShrink: 0,
    flexGrow: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  cell: {
    minWidth: COLUMN_WIDTH,
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 8,
    justifyContent: "center",
  },
  cellDesktop: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: COLUMN_WIDTH,
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  text: {
    fontSize: 13,
    color: "#111827",
  },
  textTablet: {
    fontSize: 14,
  },
  activeText: {
    color: "#10b981",
    fontWeight: "500",
  },
  inactiveText: {
    color: "#ef4444",
    fontWeight: "500",
  },
});