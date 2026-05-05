import { Platform, StyleSheet, TextInput, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useBreakpoint } from "../../../hooks/usebreakpoint"

const formatRole = (role: string) => {
  if (!role) return ""
  return role
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

// Web <select> — no outer border (wrapper provides it), no focus ring
const makeWebSelectStyle = (height: number, fontSize: number): any => ({
  width: "100%",
  height: "100%",
  border: "none",
  outline: "none",
  boxShadow: "none",
  backgroundColor: "transparent",
  paddingLeft: 10,
  paddingRight: 10,
  fontSize,
  color: "#111827",
  cursor: "pointer",
  appearance: "auto",
})

export default function UsersFilters({
  search,
  setSearch,
  role,
  setRole,
  status,
  setStatus,
  roles,
}: any) {

  const { isSmallPhone, isMobile, isPhone, isTablet } = useBreakpoint()

  const inputHeight = isSmallPhone ? 42 : 46
  const fontSize    = isSmallPhone ? 13 : 14
  const webSel      = makeWebSelectStyle(inputHeight, fontSize)

  // ── Phone / Mobile: stacked ───────────────────────────────────────────────
  if (isPhone || isMobile) {
    return (
      <View style={[styles.container, { flexDirection: "column", gap: isSmallPhone ? 8 : 10 }]}>

        {/* Search */}
        <View style={[styles.inputWrapper, { height: inputHeight }]}>
          <TextInput
            style={[styles.search, { height: inputHeight, fontSize }]}
            placeholder="Search name, email, role..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Role + Status side by side */}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={[styles.pickerWrapper, { height: inputHeight, flex: 1 }]}>
            {Platform.OS === "web" ? (
              <select value={role} onChange={(e) => setRole(e.target.value)} style={webSel}>
                <option value="">All Roles</option>
                {(roles || []).map((item: any) => (
                  <option key={item.role_id} value={item.role_name}>
                    {formatRole(item.role_name)}
                  </option>
                ))}
              </select>
            ) : (
              <Picker
                selectedValue={role}
                onValueChange={setRole}
                style={[styles.picker, { height: inputHeight }]}
                dropdownIconColor="#6B7280"
              >
                <Picker.Item label="All Roles" value="" color="#9CA3AF" />
                {(roles || []).map((item: any) => (
                  <Picker.Item
                    key={item.role_id}
                    label={formatRole(item.role_name)}
                    value={item.role_name}
                    color="#111827"
                  />
                ))}
              </Picker>
            )}
          </View>

          <View style={[styles.pickerWrapper, { height: inputHeight, flex: 1 }]}>
            {Platform.OS === "web" ? (
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={webSel}>
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            ) : (
              <Picker
                selectedValue={status}
                onValueChange={setStatus}
                style={[styles.picker, { height: inputHeight }]}
                dropdownIconColor="#6B7280"
              >
                <Picker.Item label="All Status" value="" color="#9CA3AF" />
                <Picker.Item label="Active" value="Active" color="#111827" />
                <Picker.Item label="Inactive" value="Inactive" color="#111827" />
              </Picker>
            )}
          </View>
        </View>
      </View>
    )
  }

  // ── Tablet & Desktop: single row ─────────────────────────────────────────
  return (
    <View style={[styles.container, { gap: isTablet ? 10 : 12, marginBottom: 20 }]}>

      <View style={[styles.inputWrapper, { height: inputHeight, flex: 2 }]}>
        <TextInput
          style={[styles.search, { height: inputHeight, fontSize }]}
          placeholder="Search name, email, role..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={[styles.pickerWrapper, { height: inputHeight, flex: 1 }]}>
        {Platform.OS === "web" ? (
          <select value={role} onChange={(e) => setRole(e.target.value)} style={webSel}>
            <option value="">All Roles</option>
            {(roles || []).map((item: any) => (
              <option key={item.role_id} value={item.role_name}>
                {formatRole(item.role_name)}
              </option>
            ))}
          </select>
        ) : (
          <Picker
            selectedValue={role}
            onValueChange={setRole}
            style={[styles.picker, { height: inputHeight }]}
            dropdownIconColor="#6B7280"
          >
            <Picker.Item label="All Roles" value="" color="#9CA3AF" />
            {(roles || []).map((item: any) => (
              <Picker.Item
                key={item.role_id}
                label={formatRole(item.role_name)}
                value={item.role_name}
                color="#111827"
              />
            ))}
          </Picker>
        )}
      </View>

      <View style={[styles.pickerWrapper, { height: inputHeight, flex: 1 }]}>
        {Platform.OS === "web" ? (
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={webSel}>
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        ) : (
          <Picker
            selectedValue={status}
            onValueChange={setStatus}
            style={[styles.picker, { height: inputHeight }]}
            dropdownIconColor="#6B7280"
          >
            <Picker.Item label="All Status" value="" color="#9CA3AF" />
            <Picker.Item label="Active" value="Active" color="#111827" />
            <Picker.Item label="Inactive" value="Inactive" color="#111827" />
          </Picker>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    backgroundColor: "#fff",
    justifyContent: "center",
  },
  search: {
    paddingHorizontal: 12,
    color: "#111827",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    backgroundColor: "#fff",
    justifyContent: "center",
    overflow: "hidden",
  },
  picker: {
    width: "100%",
    color: "#111827",
  },
})