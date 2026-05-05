import { View, Text, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

export const COLUMN_WIDTH = 120; // ✅ Decreased from 140 to 120
export const INFO_WIDTH = 36;    // ✅ Decreased from 40 to 36

function IconInfoCircle({ size = 18, color = "#2563eb" }: { size?: number; color?: string }) {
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
  
  if (columnKey.toLowerCase().includes("stat") || columnKey.toLowerCase() === "status") {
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
  
  if (columnKey.toLowerCase().includes("name")) {
    return stringValue.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
  
  if (columnKey.toLowerCase() === "city") {
    return stringValue.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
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
  
  if (columnKey.toLowerCase().includes("outlets") || columnKey.toLowerCase().includes("no.")) {
    const num = parseInt(stringValue);
    return isNaN(num) ? stringValue : num.toString();
  }
  
  return stringValue.charAt(0).toUpperCase() + stringValue.slice(1).toLowerCase();
};

const getColumnAlignment = (columnKey: string): "center" | "left" | "right" => {
  return "center";
};

export default function TableRow({ row, columns, onInfoPress }) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;           
  const isDesktopLarge = width >= 1280;

  const iconSize = isDesktopLarge ? 18 : isTablet ? 16 : 14; // ✅ Decreased sizes

  return (
    <View style={[styles.row, isTablet && styles.rowTablet]}>
      <Pressable
        style={styles.infoButton}
        onPress={() => onInfoPress(row)}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <IconInfoCircle size={iconSize} color="#2563eb" />
      </Pressable>

      {columns.map((col) => {
        const alignment = getColumnAlignment(col.key);
        const formattedValue = formatCellData(row?.[col.key], col.key);
        
        return (
          <View
            key={col.key}
            style={[
              styles.cell,
              isTablet && styles.cellTablet,
              isDesktop && styles.cellDesktop,
              alignment === "center" && styles.centerCell,
            ]}
          >
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[
                styles.text,
                isTablet && styles.textTablet,
                isDesktopLarge && styles.textLarge,
                alignment === "center" && styles.centerText,
                (col.key.toLowerCase().includes("stat") || col.key.toLowerCase() === "status") && 
                formattedValue.toLowerCase() === "active" && styles.activeText,
                (col.key.toLowerCase().includes("stat") || col.key.toLowerCase() === "status") && 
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
    paddingVertical: 4, // ✅ Decreased from 6 to 4
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    flexShrink: 0,
    backgroundColor: "#ffffff",
    minHeight: 36, // ✅ Decreased from 44 to 36
  },
  rowTablet: {
    paddingVertical: 5, // ✅ Decreased from 8 to 5
    minHeight: 40, // ✅ Decreased from 48 to 40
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
    paddingHorizontal: 4, // ✅ Decreased from 6 to 4
    paddingVertical: 2, // ✅ Decreased from 4 to 2
    justifyContent: "center",
    borderRightWidth: 1,
    borderRightColor: "#f3f4f6",
  },
  cellDesktop: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: COLUMN_WIDTH,
    flexShrink: 0,
    paddingHorizontal: 4, // ✅ Decreased from 6 to 4
    paddingVertical: 2, // ✅ Decreased from 4 to 2
    justifyContent: "center",
  },
  cellTablet: {
    paddingHorizontal: 5, // ✅ Decreased from 8 to 5
    paddingVertical: 3, // ✅ Decreased from 6 to 3
  },
  centerCell: {
    alignItems: "center",
    justifyContent: "center",
  },
  centerText: {
    textAlign: "center",
  },
  text: {
    fontSize: 11, // ✅ Decreased from 13 to 11
    color: "#111827",
  },
  textTablet: {
    fontSize: 12, // ✅ Decreased from 14 to 12
  },
  textLarge: {
    fontSize: 12,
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