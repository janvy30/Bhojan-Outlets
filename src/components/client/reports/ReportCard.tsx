import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import Svg, { Path, Circle, Polyline, Line } from "react-native-svg"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

// ── Icons ─────────────────────────────────────────────────────────────────────

function CartIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="21" r="1" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="20" cy="21" r="1" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function TrendingUpIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Polyline points="17 6 23 6 23 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function DollarIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="1" x2="12" y2="23" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function EyeIcon({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8" />
    </Svg>
  )
}

function DownloadIcon({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Polyline points="7 10 12 15 17 10" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Line x1="12" y1="15" x2="12" y2="3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

function EditIcon({ size = 15 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function TrashIcon({ size = 15 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="3 6 5 6 21 6" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Line x1="10" y1="11" x2="10" y2="17" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
      <Line x1="14" y1="11" x2="14" y2="17" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

function ReportIcon({ name, color, size }: { name: string; color: string; size: number }) {
  switch (name) {
    case "shopping-cart": return <CartIcon color={color} size={size} />
    case "trending-up":   return <TrendingUpIcon color={color} size={size} />
    case "dollar-sign":   return <DollarIcon color={color} size={size} />
    default:              return <CartIcon color={color} size={size} />
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ReportCard({ report, onView, onDownload, onEdit, onDelete }: any) {
  const { isSmallPhone, isMobile, cardPadding } = useBreakpoint()

  const iconBoxSize  = isSmallPhone ? 36 : isMobile ? 40 : 44
  const iconSize     = isSmallPhone ? 16 : isMobile ? 18 : 20
  const actionSize   = isSmallPhone ? 13 : 15
  const titleSize    = isSmallPhone ? 14 : isMobile ? 15 : 16
  const metaSize     = isSmallPhone ? 11 : 13
  const genSize      = isSmallPhone ? 10 : 12
  const btnPadH      = isSmallPhone ? 10 : 14
  const btnPadV      = isSmallPhone ? 6  : 8
  const btnFontSize  = isSmallPhone ? 12 : 13

  return (
    <View style={[styles.card, { padding: cardPadding }]}>

      {/* Header */}
      <View style={[styles.header, { marginBottom: isSmallPhone ? 8 : 12 }]}>
        <View style={[styles.iconBox, {
          backgroundColor: report.color + "18",
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: iconBoxSize * 0.22,
        }]}>
          <ReportIcon name={report.icon} color={report.color} size={iconSize} />
        </View>

        <View style={styles.headerRight}>
          <View style={[styles.badge, { backgroundColor: report.color + "18" }]}>
            <Text style={[styles.badgeText, { color: report.color, fontSize: isSmallPhone ? 10 : 12 }]}>
              {report.category}
            </Text>
          </View>
          <TouchableOpacity style={styles.actionIconBtn} onPress={() => onEdit(report)} hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}>
            <EditIcon size={actionSize} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIconBtn} onPress={() => onDelete(report.id)} hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}>
            <TrashIcon size={actionSize} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Title */}
      <Text style={[styles.title, { fontSize: titleSize, marginBottom: isSmallPhone ? 6 : 10 }]} numberOfLines={2}>
        {report.title}
      </Text>

      {/* Meta */}
      <Text style={[styles.meta, { fontSize: metaSize }]}>Period: {report.period}</Text>
      <Text style={[styles.meta, { fontSize: metaSize }]}>By: {report.by}</Text>
      <Text style={[styles.generated, { fontSize: genSize }]}>Generated: {report.generated}</Text>

      {/* Actions */}
      <View style={[styles.actions, { marginTop: isSmallPhone ? 12 : 16, gap: isSmallPhone ? 8 : 12 }]}>
        <TouchableOpacity
          style={[styles.viewBtn, { paddingVertical: btnPadV, paddingHorizontal: btnPadH }]}
          onPress={() => onView(report)}
        >
          <EyeIcon color="#3b82f6" size={actionSize} />
          <Text style={[styles.viewText, { fontSize: btnFontSize }]}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.downloadBtn, { paddingVertical: btnPadV, paddingHorizontal: btnPadH }]}
          onPress={() => onDownload(report)}
        >
          <DownloadIcon color="#22c55e" size={actionSize} />
          <Text style={[styles.downloadText, { fontSize: btnFontSize }]}>Download</Text>
        </TouchableOpacity>
      </View>

    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    width: "100%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconBox: {
    justifyContent: "center",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeText: {
    fontWeight: "600",
  },
  actionIconBtn: {
    padding: 4,
  },
  title: {
    fontWeight: "700",
    color: "#111827",
  },
  meta: {
    color: "#6b7280",
    marginBottom: 2,
  },
  generated: {
    color: "#9ca3af",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
  },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    backgroundColor: "#eef4ff",
  },
  viewText: {
    color: "#3b82f6",
    fontWeight: "600",
  },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    backgroundColor: "#ecfdf5",
  },
  downloadText: {
    color: "#22c55e",
    fontWeight: "600",
  },
})