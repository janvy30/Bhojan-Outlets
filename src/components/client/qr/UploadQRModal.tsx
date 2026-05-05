import DateTimePicker from "@react-native-community/datetimepicker"
import * as DocumentPicker from "../../../native/documentPicker"
import { useState, useEffect } from "react"
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import { useOutlet } from "../../../context/OutletContext"
import api from "../../../services/api"
import { useAuth } from "../../../context/AuthContext"

export default function UploadQRModal({ visible, onClose, onSuccess }: any) {
  const { isSmallPhone, isMobile, isPhone } = useBreakpoint()
  const { selectedOutlet } = useOutlet()
  const { user } = useAuth()

  const [file, setFile] = useState<any>(null)
  const [paymentTitle, setPaymentTitle] = useState("")
  const [paymentType, setPaymentType] = useState("")
  const [uploadedBy, setUploadedBy] = useState(user?.name || "")
  const [date, setDate] = useState<Date>(new Date())
  const [showPicker, setShowPicker] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.name) {
      setUploadedBy(user.name)
    }
  }, [user])

  const formatDate = (d: Date) => {
    if (!(d instanceof Date) || isNaN(d.getTime())) return ""
    return d.toISOString().split("T")[0]
  }

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["image/png", "image/jpeg", "application/pdf"],
      copyToCacheDirectory: true,
    })
    if (!result.canceled) {
      const asset = result.assets[0]

      const realFile = {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType,
        file: asset.file || null, 
      }

      console.log("PICKED FILE:", realFile)

      setFile(realFile)
    }
  }

  const resetForm = () => {
    setFile(null)
    setPaymentTitle("")
    setPaymentType("")
    setUploadedBy("")
    setDate(new Date())
  }

  // REAL BACKEND UPLOAD
  const handleAdd = async () => {
  if (!file || !paymentTitle || !selectedOutlet?.client_id) {
    console.log("Missing required fields")
    return
  }

  try {
    setLoading(true)

    const formData = new FormData()

    formData.append("qr_file", file.file)

    formData.append("client_id", selectedOutlet.client_id)
    formData.append("upi_id", paymentTitle)
    formData.append("payment_type", paymentType) 
    formData.append("uploaded_by", user?.name || "Admin")

    console.log("FORM DATA DEBUG:")
    console.log({
      client_id: selectedOutlet.client_id,
      upi_id: paymentTitle,
      payment_type: paymentType,
      uploaded_by: user?.name,
      file: file.name,
    })

    const res = await api.post("/qr/upload", formData, {
      headers: {
        "x-user-id": user?.user_id,
      },
    })

    console.log("SUCCESS:", res.data)

    resetForm()
    onSuccess && onSuccess()

  } catch (err: any) {
    console.error("UPLOAD FAILED:", err?.response?.data || err.message)
  } finally {
    setLoading(false)
  }
}

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false)
    if (selectedDate) setDate(selectedDate)
  }

  // ✅ UI untouched
  const modalWidth = isSmallPhone
    ? "96%"
    : isMobile
    ? "94%"
    : isPhone
    ? "85%"
    : 420

  const labelSize = isSmallPhone ? 12 : 13
  const inputPad  = isSmallPhone ? 8 : 10
  const titleSize = isSmallPhone ? 15 : 18
  const previewSz = isSmallPhone ? 90 : 120

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.modal, { width: modalWidth as any }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 10 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.title, { fontSize: titleSize, marginBottom: isSmallPhone ? 14 : 18 }]}>
              Upload New QR Code
            </Text>

            {/* FILE */}
<Text style={[styles.label, { fontSize: labelSize }]}>QR File</Text>

{Platform.OS === "web" ? (
  <View
    style={[
      styles.uploadBtn,
      {
        padding: isSmallPhone ? 10 : 12,
        justifyContent: "center",
      },
    ]}
  >
    <input
      type="file"
      accept="image/png,image/jpeg,application/pdf"
      style={{
        width: "100%",
        cursor: "pointer",
        fontSize: `${labelSize}px`,
      }}
      onChange={(e: any) => {
        const selectedFile = e.target.files[0]

        if (!selectedFile) return

        console.log("REAL FILE:", selectedFile)

        setFile({
          file: selectedFile,   // 🔥 REAL FILE (THIS FIXES EVERYTHING)
          name: selectedFile.name,
          type: selectedFile.type,
          uri: URL.createObjectURL(selectedFile), // for preview
        })
      }}
    />
  </View>
) : (
  <TouchableOpacity
    style={[styles.uploadBtn, { padding: isSmallPhone ? 10 : 12 }]}
    onPress={pickFile}
  >
    <Text style={{ fontSize: labelSize }}>
      {file ? "Change File" : "Upload QR File"}
    </Text>
  </TouchableOpacity>
)}

{file && (
  <View style={styles.filePreview}>
    {file.type?.includes("image") && file.uri && (
      <Image
        source={{ uri: file.uri }}
        style={{
          width: previewSz,
          height: previewSz,
          alignSelf: "center",
          marginBottom: 8,
        }}
      />
    )}
    <Text
      style={[
        styles.fileName,
        { fontSize: isSmallPhone ? 11 : 12 },
      ]}
    >
      {file.name}
    </Text>
  </View>
)}

            {/* TITLE */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Payment Title</Text>
            <TextInput
              placeholder="Enter payment title"
              placeholderTextColor="#9ca3af"
              style={[styles.input, { padding: inputPad, fontSize: labelSize }]}
              value={paymentTitle}
              onChangeText={setPaymentTitle}
            />

            {/* TYPE */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Payment Type</Text>
            <TextInput
              placeholder="Enter payment type"
              placeholderTextColor="#9ca3af"
              style={[styles.input, { padding: inputPad, fontSize: labelSize }]}
              value={paymentType}
              onChangeText={setPaymentType}
            />

            {/* UPLOADED BY */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Uploaded By</Text>
            <TextInput
              value={uploadedBy}
              editable={false}
              style={[styles.input, styles.readOnly, { padding: inputPad, fontSize: labelSize }]}
            />

            {/* DATE */}
            <Text style={[styles.label, { fontSize: labelSize }]}>Upload Date</Text>

            {Platform.OS === "web" ? (
              <View style={styles.dateWrapper}>
                <input
                  type="date"
                  value={formatDate(date)}
                  onChange={(e) => {
                    if (e.target.value) setDate(new Date(e.target.value))
                  }}
                  style={{
                    width: "100%",
                    border: "none",
                    fontSize: `${labelSize}px`,
                    background: "transparent",
                  }}
                />
                <Text style={styles.calendarIcon}>📅</Text>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.dateWrapper}
                  onPress={() => setShowPicker(true)}
                >
                  <Text style={{ fontSize: labelSize }}>{formatDate(date)}</Text>
                  <Text style={styles.calendarIcon}>📅</Text>
                </TouchableOpacity>
                {showPicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                  />
                )}
              </>
            )}

            {/* ACTIONS */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { padding: isSmallPhone ? 8 : 10 }]}
                onPress={onClose}
              >
                <Text style={{ fontSize: labelSize }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.addBtn,
                  { paddingVertical: isSmallPhone ? 8 : 10, paddingHorizontal: isSmallPhone ? 12 : 14 },
                ]}
                onPress={handleAdd}
                disabled={loading}
              >
                <Text style={{ color: "white", fontSize: labelSize, fontWeight: "600" }}>
                  {loading ? "Uploading..." : "Add QR"}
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
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    maxHeight: "90%",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  title: {
    fontWeight: "700",
    color: "#111827",
  },
  label: {
    fontWeight: "600",
    marginBottom: 6,
    color: "#374151",
  },
  uploadBtn: {
    backgroundColor: "#e5e7eb",
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 14,
  },
  filePreview: {
    alignItems: "center",
    marginBottom: 12,
  },
  fileName: {
    color: "#374151",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    marginBottom: 14,
    color: "#111827",
    backgroundColor: "#F9FAFB",
  },
  dateWrapper: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
  },
  calendarIcon: {
    fontSize: 16,
    opacity: 0.6,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  cancelBtn: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  addBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 6,
  },
  readOnly: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280"
  },
})