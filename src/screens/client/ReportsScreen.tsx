import { useState } from "react"
import { Alert, Platform, StyleSheet, Text, View } from "react-native"
import AddReportModal from "../../components/client/reports/AddReportModal"
import ReportsGrid from "../../components/client/reports/ReportsGrid"
import ReportsToolbar from "../../components/client/reports/ReportsToolbar"
import { useReports } from "../../context/ReportsContext"
import { useBreakpoint } from "../../hooks/usebreakpoint"

export default function ReportsScreen() {
  const { isSmallPhone, isMobile, isPhone, isTablet, spacing } = useBreakpoint()
  const { reports, deleteReport } = useReports()

  const [search, setSearch]       = useState("")
  const [filter, setFilter]       = useState("All")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingReport, setEditingReport] = useState<any>(null)

  const filteredReports = reports.filter((report: any) => {
    const title    = report.title?.toLowerCase() || ""
    const category = report.category?.toLowerCase() || ""
    const by       = report.by?.toLowerCase() || ""
    const text     = search.toLowerCase()
    const matchSearch = title.includes(text) || category.includes(text) || by.includes(text)
    const matchFilter = filter === "All" || report.category === filter
    return matchSearch && matchFilter
  })

  const handleView = (report: any) => {
    if (!report.fileUri) { Alert.alert("No file", "This report has no file attached."); return }
    if (Platform.OS === "web") window.open(report.fileUri, "_blank")
    else Alert.alert("Preview not supported on this device yet.")
  }

  const handleDownload = (report: any) => {
    if (!report.fileUri) { Alert.alert("No file", "This report has no file attached."); return }
    if (Platform.OS === "web") {
      const link = document.createElement("a")
      link.href = report.fileUri
      link.download = report.title || "report"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      Alert.alert("Download not supported on this device yet.")
    }
  }

  const handleEdit = (report: any) => {
    setEditingReport(report)
    setModalOpen(true)
  }

  const handleDelete = (id: string) => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to delete this report?")) deleteReport(id)
    } else {
      Alert.alert("Delete Report", "Are you sure you want to delete this report?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteReport(id) },
      ])
    }
  }

  const padH    = isSmallPhone ? 14 : isMobile ? 16 : 24
  const padT    = isSmallPhone ? 12 : 18
  const titleSz = isSmallPhone ? 22 : isMobile ? 24 : 28
  const subSz   = isSmallPhone ? 12 : 14

  return (
    <View style={[styles.container, { paddingHorizontal: padH, paddingTop: padT }]}>

      {/* HEADER — stacks on phones */}
      <View style={[
        styles.headerRow,
        isPhone && styles.headerRowPhone,
        { marginBottom: isSmallPhone ? 16 : 24, zIndex: 1000, elevation: 1000 },
      ]}>
        <View>
          <Text style={[styles.title, { fontSize: titleSz }]}>Reports</Text>
          <Text style={[styles.subtitle, { fontSize: subSz }]}>
            View and download generated reports
          </Text>
        </View>

        <ReportsToolbar
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
          onAddReport={() => { setEditingReport(null); setModalOpen(true) }}
        />
      </View>

      {/* GRID */}
      <View style={{ flex: 1, zIndex: 1 }}>
        <ReportsGrid
          reports={filteredReports}
          onView={handleView}
          onDownload={handleDownload}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </View>

      <AddReportModal
        visible={modalOpen}
        editingReport={editingReport}
        onClose={() => { setModalOpen(false); setEditingReport(null) }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f7fb",
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerRowPhone: {
    flexDirection: "column",
    gap: 14,
  },
  title: {
    fontWeight: "700",
    color: "#111",
  },
  subtitle: {
    color: "#666",
    marginTop: 4,
  },
})
