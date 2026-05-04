import { useEffect, useState } from "react"
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native"
import Svg, { Polyline } from "react-native-svg"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import { useReports } from "../../../context/ReportsContext"

function ChevronDownIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="6 9 12 15 18 9" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function ChevronUpIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="18 15 12 9 6 15" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function CheckIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="20 6 9 17 4 12" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

export default function AddReportModal({ visible, onClose, editingReport }: any) {

  const { addReport, updateReport } = useReports()
  const { isSmallPhone, isMobile, isPhone, modalWidth } = useBreakpoint()

  const [title, setTitle]         = useState("")
  const [createdBy, setCreatedBy] = useState("")
  const [type, setType]           = useState("Sales")
  const [path, setPath]           = useState("")
  const [openType, setOpenType]   = useState(false)

  const types = ["Sales", "Inventory", "Financial"]

  useEffect(() => {
    if (editingReport) {
      setTitle(editingReport.title)
      setCreatedBy(editingReport.by)
      setType(editingReport.category)
      setPath(editingReport.path || "")
    } else {
      setTitle("")
      setCreatedBy("")
      setType("Sales")
      setPath("")
    }
  }, [editingReport])

  const generatePeriod = () => {
    const date = new Date()
    return `${date.toLocaleString("default", { month: "long" })} ${date.getFullYear()}`
  }

  const generateDate = () =>
    new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

  const handleSave = async () => {
    if (!title || !createdBy || !path) return

    const designMap: any = {
      Sales:     { icon: "shopping-cart", color: "#3b82f6" },
      Inventory: { icon: "trending-up",   color: "#22c55e" },
      Financial: { icon: "dollar-sign",   color: "#f97316" }
    }

    const design = designMap[type]

    const reportData = {
      id:        editingReport ? editingReport.id : Date.now().toString(),
      title,
      category:  type,
      icon:      design.icon,
      color:     design.color,
      by:        createdBy,
      period:    editingReport ? editingReport.period    : generatePeriod(),
      generated: editingReport ? editingReport.generated : generateDate(),
      path,
      size:      editingReport?.size || "1.0 MB"
    }

    if (editingReport) {
      await updateReport(reportData)
    } else {
      await addReport(reportData)
    }

    onClose()
  }

  // Responsive values
  const labelSize   = isSmallPhone ? 12 : 13
  const inputH      = isSmallPhone ? 40 : 44
  const inputPadH   = isSmallPhone ? 10 : 12
  const titleSize   = isSmallPhone ? 15 : 18
  const headingMB   = isSmallPhone ? 12 : 14
  const inputMB     = isSmallPhone ? 10 : 14
  const btnPadH     = isSmallPhone ? 14 : 20
  const btnPadV     = isSmallPhone ? 9  : 10

   return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.modal, { width: modalWidth as any, maxWidth: 520 }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 8 }}
          >
            <Text style={[styles.heading, { fontSize: titleSize, marginBottom: headingMB }]}>
              {editingReport ? "Edit Report" : "Add New Report"}
            </Text>

            {/* Title */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Report Title</Text>
            <TextInput
              placeholder="Enter report title"
              value={title}
              onChangeText={setTitle}
              style={[styles.input, { height: inputH, paddingHorizontal: inputPadH, marginBottom: inputMB, fontSize: labelSize }]}
            />

            {/* Created By */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Created By</Text>
            <TextInput
              placeholder="Enter creator name"
              value={createdBy}
              onChangeText={setCreatedBy}
              style={[styles.input, { height: inputH, paddingHorizontal: inputPadH, marginBottom: inputMB, fontSize: labelSize }]}
            />

            {/* Report Type — custom dropdown */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Report Type</Text>
            <View style={[styles.dropdownWrapper, { marginBottom: inputMB, zIndex: 500 }]}>
              <TouchableOpacity
                style={[styles.dropdownButton, { height: inputH, paddingHorizontal: inputPadH }]}
                onPress={() => setOpenType(!openType)}
              >
                <Text style={[styles.dropdownText, { fontSize: labelSize }]}>{type}</Text>
                {openType ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </TouchableOpacity>

              {openType && (
                <View style={styles.dropdown}>
                  {types.map((item) => {
                    const active = item === type
                    return (
                      <TouchableOpacity
                        key={item}
                        style={[styles.dropdownItem, active && styles.dropdownActive]}
                        onPress={() => { setType(item); setOpenType(false) }}
                      >
                        <Text style={[styles.dropdownItemText, { fontSize: labelSize }, active && styles.dropdownActiveText]}>
                          {item}
                        </Text>
                        {active && <CheckIcon />}
                      </TouchableOpacity>
                    )
                  })}
                </View>
              )}
            </View>

            {/* Upload Path */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Upload Path</Text>
            <TextInput
              placeholder="Enter report file path"
              value={path}
              onChangeText={setPath}
              style={[styles.input, { height: inputH, paddingHorizontal: inputPadH, marginBottom: inputMB, fontSize: labelSize }]}
            />

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.cancel, { paddingVertical: btnPadV, paddingHorizontal: btnPadH }]}
                onPress={onClose}
              >
                <Text style={[styles.cancelText, { fontSize: labelSize }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.add, { paddingVertical: btnPadV, paddingHorizontal: btnPadH }]}
                onPress={handleSave}
              >
                <Text style={[styles.addText, { fontSize: labelSize }]}>
                  {editingReport ? "Update Report" : "Generate Report"}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 22,
    maxHeight: "90%",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  heading: {
    fontWeight: "600",
    color: "#111827",
  },
  label: {
    fontWeight: "600",
    color: "#111827",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    color: "#111827",
    backgroundColor: "#F9FAFB",
  },
  dropdownWrapper: {
    position: "relative",
  },
  dropdownButton: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
  },
  dropdownText: {
    color: "#374151",
    fontWeight: "500",
  },
  dropdown: {
    position: "absolute",
    top: 50,
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    paddingVertical: 6,
    zIndex: 1000,
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  dropdownItemText: {
    color: "#374151",
    fontWeight: "500",
  },
  dropdownActive:     { backgroundColor: "#eff6ff" },
  dropdownActiveText: { color: "#2563eb", fontWeight: "600" },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 4,
  },
  cancel: {
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cancelText: {
    color: "#374151",
    fontWeight: "500",
  },
  add: {
    backgroundColor: "#3b82f6",
    borderRadius: 10,
  },
  addText: {
    color: "#fff",
    fontWeight: "600",
  },
})