import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import Svg, { Path, Circle, Polyline, Line } from "react-native-svg"

// ── SVG Icons ─────────────────────────────────────────────────────────────────

function CartIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="21" r="1" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="20" cy="21" r="1" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path
        d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function TrendingUpIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="23 6 13.5 15.5 8.5 10.5 1 18"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Polyline
        points="17 6 23 6 23 12"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function DollarIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="1" x2="12" y2="23" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Path
        d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function EyeIcon({ color }: { color: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8" />
    </Svg>
  )
}

function DownloadIcon({ color }: { color: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Polyline
        points="7 10 12 15 17 10"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Line
        x1="12" y1="15" x2="12" y2="3"
        stroke={color} strokeWidth="1.8" strokeLinecap="round"
      />
    </Svg>
  )
}

function EditIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function TrashIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="3 6 5 6 21 6"
        stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
        stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Path
        d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"
        stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Line x1="10" y1="11" x2="10" y2="17" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
      <Line x1="14" y1="11" x2="14" y2="17" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

// ── Icon selector by report icon name ────────────────────────────────────────

function ReportIcon({ name, color }: { name: string; color: string }) {
  switch (name) {
    case "shopping-cart": return <CartIcon color={color} />
    case "trending-up":   return <TrendingUpIcon color={color} />
    case "dollar-sign":   return <DollarIcon color={color} />
    default:              return <CartIcon color={color} />
  }
}

// ── ReportCard ────────────────────────────────────────────────────────────────

export default function ReportCard({
  report,
  onView,
  onDownload,
  onEdit,
  onDelete
}: any) {

  return (

    <View style={styles.card}>

      {/* Header */}
      <View style={styles.header}>

        <View style={[styles.iconBox, { backgroundColor: report.color + "18" }]}>
          <ReportIcon name={report.icon} color={report.color} />
        </View>

        <View style={styles.headerRight}>

          <View style={[styles.badge, { backgroundColor: report.color + "18" }]}>
            <Text style={[styles.badgeText, { color: report.color }]}>
              {report.category}
            </Text>
          </View>

          {/* Edit + Delete */}
          <TouchableOpacity style={styles.actionIconBtn} onPress={() => onEdit(report)}>
            <EditIcon />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionIconBtn} onPress={() => onDelete(report.id)}>
            <TrashIcon />
          </TouchableOpacity>

        </View>

      </View>

      {/* Title */}
      <Text style={styles.title}>{report.title}</Text>

      {/* Details */}
      <Text style={styles.meta}>Period: {report.period}</Text>
      <Text style={styles.meta}>By: {report.by}</Text>
      <Text style={styles.generated}>Generated: {report.generated}</Text>

      {/* Bottom Actions */}
      <View style={styles.actions}>

        <TouchableOpacity style={styles.viewBtn} onPress={() => onView(report)}>
          <EyeIcon color="#3b82f6" />
          <Text style={styles.viewText}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.downloadBtn} onPress={() => onDownload(report)}>
          <DownloadIcon color="#22c55e" />
          <Text style={styles.downloadText}>Download</Text>
        </TouchableOpacity>

      </View>

    </View>

  )
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center"
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "600"
  },

  actionIconBtn: {
    padding: 4
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10
  },

  meta: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 2
  },

  generated: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4
  },

  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16
  },

  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#eef4ff"
  },

  viewText: {
    color: "#3b82f6",
    fontWeight: "600",
    fontSize: 13
  },

  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#ecfdf5"
  },

  downloadText: {
    color: "#22c55e",
    fontWeight: "600",
    fontSize: 13
  }

})