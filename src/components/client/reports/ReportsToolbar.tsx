import { useState } from "react"
import { StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from "react-native"
import Svg, { Line, Path, Polyline } from "react-native-svg"

// ── SVG Icons ─────────────────────────────────────────────────────────────────

function SearchIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z"
        stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
      <Line
        x1="21" y1="21" x2="16.65" y2="16.65"
        stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round"
      />
    </Svg>
  )
}

function ChevronDownIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="6 9 12 15 18 9"
        stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function ChevronUpIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="18 15 12 9 6 15"
        stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function CheckIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="20 6 9 17 4 12"
        stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  )
}

function PlusIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="5" x2="12" y2="19" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <Line x1="5" y1="12" x2="19" y2="12" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ReportsToolbar({
  search,
  setSearch,
  filter,
  setFilter,
  onAddReport
}: any) {
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  const [open, setOpen] = useState(false)
  const filters = ["All", "Sales", "Inventory", "Financial"]

  return (

    <View style={[styles.container, isMobile && styles.mobileContainer]}>

      {/* SEARCH */}
      <View style={[styles.searchBox, isMobile && styles.searchBoxMobile]}>
        <SearchIcon />
        <TextInput
          placeholder="Search reports..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
          style={styles.input}
        />
      </View>

      {/* FILTER */}
      <View style={[styles.filterWrapper, isMobile && styles.mobileField]}>

        <TouchableOpacity
          style={[styles.filterButton, isMobile && styles.filterButtonMobile]}
          onPress={() => setOpen(!open)}
        >
          <Text style={styles.filterText}>{filter}</Text>
          {open ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </TouchableOpacity>

        {open && (
          <View style={styles.dropdown}>
            {filters.map((item) => {
              const active = filter === item
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.dropdownItem, active && styles.activeItem]}
                  onPress={() => { setFilter(item); setOpen(false) }}
                >
                  <Text style={[styles.dropdownText, active && styles.activeText]}>
                    {item}
                  </Text>
                  {active && <CheckIcon />}
                </TouchableOpacity>
              )
            })}
          </View>
        )}

      </View>

      {/* ADD REPORT */}
      <TouchableOpacity
        style={[styles.addButton, isMobile && styles.addButtonMobile]}
        onPress={onAddReport}
      >
        <PlusIcon />
        <Text style={styles.addText}>Add New Report</Text>
      </TouchableOpacity>

    </View>

  )
}

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    zIndex: 100
  },
  mobileContainer: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    width: 240
  },
  searchBoxMobile: {
    width: "100%",
  },

  input: {
    marginLeft: 8,
    flex: 1,
    fontSize: 14
  },

  filterWrapper: {
    position: "relative"
  },
  mobileField: {
    width: "100%",
  },

  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    width: 140
  },
  filterButtonMobile: {
    width: "100%",
  },

  filterText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111827"
  },

  dropdown: {
    position: "absolute",
    top: 48,
    left: 0,
    width: 160,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    paddingVertical: 6,
    zIndex: 200
  },

  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8
  },

  dropdownText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500"
  },

  activeItem: {
    backgroundColor: "#eff6ff"
  },

  activeText: {
    color: "#2563eb",
    fontWeight: "600"
  },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3b82f6",
    paddingHorizontal: 16,
    height: 42,
    borderRadius: 10,
    gap: 6
  },
  addButtonMobile: {
    width: "100%",
  },

  addText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14
  }

})
