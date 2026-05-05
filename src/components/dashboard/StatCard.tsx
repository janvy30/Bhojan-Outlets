import { View, Text, StyleSheet, Platform, useWindowDimensions } from "react-native";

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
  const { width } = useWindowDimensions();

  // Responsive breakpoints
  const isSmallPhone = width < 360;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  return (
    <View
      style={[
        styles.card,
        isSmallPhone && styles.cardSmallPhone,
        isMobile && !isSmallPhone && styles.cardMobile,
        isTablet && styles.cardTablet,
      ]}
    >
      <Text
        style={[
          styles.title,
          isSmallPhone && styles.titleSmall,
        ]}
        numberOfLines={2}
      >
        {title}
      </Text>

      <Text
        style={[
          styles.value,
          isSmallPhone && styles.valueSmall,
          isMobile && !isSmallPhone && styles.valueMobile,
          highlight === "success" && { color: "#16a34a" },
          highlight === "danger" && { color: "#dc2626" },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>

      {subtitle && (
        <Text
          style={[styles.subtitle, isSmallPhone && styles.subtitleSmall]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 14,
    margin: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    elevation: 3,
    shadowColor: "#0f172a",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    ...(Platform.OS === "web"
      ? ({ boxShadow: "0 2px 10px rgba(15,23,42,0.07)" } as any)
      : {}),
  },
  // Small phones (< 360px): very compact
  cardSmallPhone: {
    minWidth: 120,
    padding: 12,
    margin: 4,
    borderRadius: 10,
  },
  // Regular mobiles (360–767px)
  cardMobile: {
    minWidth: 130,
    padding: 14,
    margin: 5,
  },
  // Tablets (768–1023px)
  cardTablet: {
    minWidth: 160,
    padding: 18,
  },

  title: {
    fontSize: 13,
    fontWeight: "500",
    color: "#6b7280",
    marginBottom: 6,
  },
  titleSmall: {
    fontSize: 11,
    marginBottom: 4,
  },

  value: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
    marginVertical: 4,
  },
  valueSmall: {
    fontSize: 20,
    marginVertical: 2,
  },
  valueMobile: {
    fontSize: 24,
  },

  subtitle: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 2,
  },
  subtitleSmall: {
    fontSize: 10,
  },
});