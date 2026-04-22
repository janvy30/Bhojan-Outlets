import { StyleSheet, Text, View } from "react-native"
import Svg, { Path, Line, Polyline, Rect, Circle } from "react-native-svg"

type Props = {
  title: string
  value: string
  subtitle: string
  color: string
  icon: "users" | "user-check" | "user-x" | "file-text"
}

function UsersIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="9" cy="7" r="4" />
      <Path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  )
}

function UserCheckIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="8.5" cy="7" r="4" />
      <Polyline points="17 11 19 13 23 9" />
    </Svg>
  )
}

function UserXIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <Circle cx="8.5" cy="7" r="4" />
      <Line x1="18" y1="8" x2="23" y2="13" />
      <Line x1="23" y1="8" x2="18" y2="13" />
    </Svg>
  )
}

function FileTextIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <Polyline points="14 2 14 8 20 8" />
      <Line x1="16" y1="13" x2="8" y2="13" />
      <Line x1="16" y1="17" x2="8" y2="17" />
      <Polyline points="10 9 9 9 8 9" />
    </Svg>
  )
}

function IconRenderer({ icon, color }: { icon: Props["icon"]; color: string }) {
  switch (icon) {
    case "users":       return <UsersIcon color={color} />
    case "user-check":  return <UserCheckIcon color={color} />
    case "user-x":      return <UserXIcon color={color} />
    case "file-text":   return <FileTextIcon color={color} />
  }
}

export default function StatsCard({ title, value, subtitle, color, icon }: Props) {
  return (
    <View style={styles.card}>

      <View style={[styles.iconBox, { backgroundColor: color + "18" }]}>
        <IconRenderer icon={icon} color={color} />
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

    </View>
  )
}

const styles = StyleSheet.create({

  card: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14
  },

  title: {
    fontSize: 13,
    color: "#6b7280"
  },

  value: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#111827",
    marginVertical: 4
  },

  subtitle: {
    fontSize: 12,
    color: "#9ca3af"
  }

})