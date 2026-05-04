import { useState } from "react"
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native"
import Svg, { Line, Path, Polyline } from "react-native-svg"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

function SearchIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Line x1="21" y1="21" x2="16.65" y2="16.65" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

function ChevronDownIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="6 9 12 15 18 9" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

function ChevronUpIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="18 15 12 9 6 15" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

function PlusIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="5" x2="12" y2="19" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <Line x1="5" y1="12" x2="19" y2="12" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  )
}

export default function ReportsToolbar({ search, setSearch, filter, setFilter, onAddReport }: any) {
  const { isSmallPhone, isMobile, isPhone, isTablet } = useBreakpoint()
  const [open, setOpen] = useState(false)
  const filters = ["All", "Sales", "Inventory", "Financial"]

  const inputH    = isSmallPhone ? 38 : 42
  const fontSize  = isSmallPhone ? 13 : 14
  const iconSize  = isSmallPhone ? 14 : 16
  const gap       = isSmallPhone ? 8 : 10

  // On phones: stack vertically, row of [filter + add] below search
  // On tablet+: single row [search | filter | add]

  if (isPhone) {
    return (
      <View style={[styles.phoneContainer, { gap }]}>

        {/* Search full-width */}
        <View style={[styles.searchBox, { height: inputH, width: "100%" }]}>
          <SearchIcon size={iconSize} />
          <TextInput
            placeholder="Search reports..."
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={setSearch}
            style={[styles.input, { fontSize }]}
          />
        </View>

        {/* Filter + Add side by side */}
        <View style={[styles.phoneRow, { gap }]}>

          {/* Filter */}
          <View style={[styles.filterWrapper, { flex: 1, zIndex: 100 }]}>
            <TouchableOpacity
              style={[styles.filterButton, { height: inputH, flex: 1 }]}
              onPress={() => setOpen(!open)}
            >
              <Text style={[styles.filterText, { fontSize }]}>{filter}</Text>
              {open ? <ChevronUpIcon size={iconSize} /> : <ChevronDownIcon size={iconSize} />}
            </TouchableOpacity>

            {open && (
              <View style={[styles.dropdown, { width: "100%" }]}>
                {filters.map((item) => {
                  const active = filter === item
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[styles.dropdownItem, active && styles.activeItem]}
                      onPress={() => { setFilter(item); setOpen(false) }}
                    >
                      <Text style={[styles.dropdownText, { fontSize }, active && styles.activeText]}>{item}</Text>
                      {active && <CheckIcon size={iconSize} />}
                    </TouchableOpacity>
                  )
                })}
              </View>
            )}
          </View>

          {/* Add */}
          <TouchableOpacity style={[styles.addButton, { height: inputH, flex: 1 }]} onPress={onAddReport}>
  <Text style={[styles.addText, { fontSize }]}>Add Report</Text>
</TouchableOpacity>

        </View>
      </View>
    )
  }

  // ── Tablet / Desktop: single row ─────────────────────────────────────────
  return (
    <View style={[styles.container, { gap, zIndex: 100 }]}>

      {/* Search */}
      <View style={[styles.searchBox, { height: inputH, width: isTablet ? 200 : 260 }]}>
        <SearchIcon size={iconSize} />
        <TextInput
          placeholder="Search reports..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
          style={[styles.input, { fontSize }]}
        />
      </View>

      {/* Filter */}
      <View style={[styles.filterWrapper, { zIndex: 200 }]}>
        <TouchableOpacity
          style={[styles.filterButton, { height: inputH, width: isTablet ? 120 : 140 }]}
          onPress={() => setOpen(!open)}
        >
          <Text style={[styles.filterText, { fontSize }]}>{filter}</Text>
          {open ? <ChevronUpIcon size={iconSize} /> : <ChevronDownIcon size={iconSize} />}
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
                  <Text style={[styles.dropdownText, { fontSize }, active && styles.activeText]}>{item}</Text>
                  {active && <CheckIcon size={iconSize} />}
                </TouchableOpacity>
              )
            })}
          </View>
        )}
      </View>

      {/* Add */}
      <TouchableOpacity style={[styles.addButton, { height: inputH, paddingHorizontal: isTablet ? 12 : 16 }]} onPress={onAddReport}>
  <Text style={[styles.addText, { fontSize }]}>Add New Report</Text>
</TouchableOpacity>

    </View>
  )
}

const styles = StyleSheet.create({
  // Desktop/tablet row
  container: {
    flexDirection: "row",
    alignItems: "center",
  },

  // Phone stacked
  phoneContainer: {
  flexDirection: "column",
  width: "100%",
  alignSelf: "stretch", // ✅ ensures full width usage
},
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
  },

 searchBox: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#ffffff",
  borderWidth: 1,
  borderColor: "#e5e7eb",
  borderRadius: 10,
  paddingHorizontal: 12,
  width: "100%", // ✅ force full width
},

  input: {
    marginLeft: 8,
    flex: 1,
    color: "#111827",
  },

  filterWrapper: {
    position: "relative",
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
  },

  filterText: {
    fontWeight: "500",
    color: "#111827",
  },

  dropdown: {
    position: "absolute",
    top: 48,
    left: 0,
    minWidth: 150,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
    paddingVertical: 6,
    zIndex: 300,
  },

  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },

  dropdownText: {
    color: "#374151",
    fontWeight: "500",
  },

  activeItem: {
    backgroundColor: "#eff6ff",
  },

  activeText: {
    color: "#2563eb",
    fontWeight: "600",
  },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3b82f6",
    borderRadius: 10,
    gap: 6,
  },

  addText: {
    color: "#ffffff",
    fontWeight: "600",
  },
})