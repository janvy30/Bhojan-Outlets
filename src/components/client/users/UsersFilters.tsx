import { Platform, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { Picker } from "@react-native-picker/picker";

export default function UsersFilters({
  search,
  setSearch,
  role,
  setRole,
  status,
  setStatus,
  roles,
}: any) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const webSelectStyle: any = {
    height: 44,
    width: "100%",
    border: "1px solid #D1D5DB",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    paddingLeft: 12,
    paddingRight: 12,
    fontSize: 14,
    color: "#111827",
    outline: "none",
    cursor: "pointer",
  };

  return (
    <View style={[styles.container, isMobile && styles.mobileContainer]}>

      {/* SEARCH */}
      <View style={[styles.inputWrapper, isMobile && styles.mobileField]}>
        <TextInput
          style={styles.search}
          placeholder="Search name, email, role..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* ROLE FILTER */}
      <View style={[styles.pickerWrapper, isMobile && styles.mobileField]}>
        {Platform.OS === "web" ? (
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={webSelectStyle}
          >
            <option value="">All Roles</option>
            {(roles || []).map((item: any) => (
              <option key={item.role_id} value={item.role_name}>
                {item.role_name}
              </option>
            ))}
          </select>
        ) : (
          <Picker selectedValue={role} onValueChange={setRole} style={styles.picker}>
            <Picker.Item label="All Roles" value="" />
            {(roles || []).map((item: any) => (
              <Picker.Item key={item.role_id} label={item.role_name} value={item.role_name} />
            ))}
          </Picker>
        )}
      </View>

      {/* STATUS FILTER */}
      <View style={[styles.pickerWrapper, isMobile && styles.mobileField]}>
        {Platform.OS === "web" ? (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={webSelectStyle}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        ) : (
          <Picker selectedValue={status} onValueChange={setStatus} style={styles.picker}>
            <Picker.Item label="All Status" value="" />
            <Picker.Item label="Active" value="Active" />
            <Picker.Item label="Inactive" value="Inactive" />
          </Picker>
        )}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  mobileContainer: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  inputWrapper: {
    flex: 2,
    height: 44,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    overflow: "hidden",
  },
  search: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#111827",
  },
  pickerWrapper: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    overflow: "hidden",
  },
  mobileField: {
    width: "100%",
    flex: 0,
  },
  picker: {
    height: 44,
    width: "100%",
    color: "#111827",
  },
});