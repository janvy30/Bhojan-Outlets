import { StyleSheet, Text, View } from "react-native"
import Svg, { Path, Line, Polyline, Circle } from "react-native-svg"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

type Props = {
  title: string
  value: string
  subtitle: string
  color: string
  icon: "users" | "user-check" | "user-x" | "file-text"
}

function UsersIcon({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="9" cy="7" r="4" />
      <Path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  )
}

function UserCheckIcon({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="8.5" cy="7" r="4" />
      <Polyline points="17 11 19 13 23 9" />
    </Svg>
  )
}

function UserXIcon({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="8.5" cy="7" r="4" />
      <Line x1="18" y1="8" x2="23" y2="13" />
      <Line x1="23" y1="8" x2="18" y2="13" />
    </Svg>
  )
}

function FileTextIcon({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <Polyline points="14 2 14 8 20 8" />
      <Line x1="16" y1="13" x2="8" y2="13" />
      <Line x1="16" y1="17" x2="8" y2="17" />
      <Polyline points="10 9 9 9 8 9" />
    </Svg>
  )
}

function IconRenderer({ icon, color, size }: { icon: Props["icon"]; color: string; size: number }) {
  switch (icon) {
    case "users":      return <UsersIcon color={color} size={size} />
    case "user-check": return <UserCheckIcon color={color} size={size} />
    case "user-x":     return <UserXIcon color={color} size={size} />
    case "file-text":  return <FileTextIcon color={color} size={size} />
  }
}

export default function StatsCard({ title, value, subtitle, color, icon }: Props) {
  const { isSmallPhone, isPhone, isTablet } = useBreakpoint()

  // Tighter sizing for phone 2-col layout so nothing overflows
  const iconSize    = isSmallPhone ? 15 : isPhone ? 16 : isTablet ? 19 : 22
  const iconBoxSize = isSmallPhone ? 30 : isPhone ? 34 : isTablet ? 40 : 48
  const valueSize   = isSmallPhone ? 18 : isPhone ? 20 : isTablet ? 22 : 26
  const titleSize   = isSmallPhone ? 10 : isPhone ? 11 : 13
  const subtitleSize= isSmallPhone ? 9  : isPhone ? 10 : 12
  const cardPadding = isSmallPhone ? 10 : isPhone ? 12 : isTablet ? 16 : 20
  const iconMB      = isPhone ? 7 : 12

  return (
    <View style={[styles.card, { padding: cardPadding }]}>
      <View style={[
        styles.iconBox,
        {
          backgroundColor: color + "18",
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: iconBoxSize * 0.22,
          marginBottom: iconMB,
        },
      ]}>
        <IconRenderer icon={icon} color={color} size={iconSize} />
      </View>

      <Text style={[styles.title, { fontSize: titleSize }]} numberOfLines={1}>
        {title}
      </Text>
      <Text style={[styles.value, { fontSize: valueSize }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[styles.subtitle, { fontSize: subtitleSize }]} numberOfLines={1}>
        {subtitle}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  iconBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#6b7280",
    fontWeight: "500",
  },
  value: {
    fontWeight: "bold",
    color: "#111827",
    marginVertical: 3,
  },
  subtitle: {
    color: "#9ca3af",
  },
})