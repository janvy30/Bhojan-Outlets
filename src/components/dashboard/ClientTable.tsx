import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useState } from "react";

import TableHeader from "./TableHeader";
import TableRow from "./TableRow";
import { useDashboardContext } from "../../context/DashboardContext";

type Props = {
  data: any[];
  onInfoPress: (row: any) => void;
};

const MIN_COL_WIDTH = 110;

export default function ClientTable({ data, onInfoPress }: Props) {
  const { width } = useWindowDimensions();
  const { columns } = useDashboardContext();
  const [filters, setFilters] = useState<Record<string, string>>({});

  const isMobile = width < 768;

  const visibleColumns = columns.filter((c: any) => c.selected);

  const tableMinWidth = Math.max(720, 30 + visibleColumns.length * MIN_COL_WIDTH);
  const tableWidth = isMobile ? tableMinWidth : "100%";

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const filteredData = (data ?? []).filter((row: any) =>
    visibleColumns.every((col: any) => {
      const filterVal = filters[col.key];
      if (!filterVal || filterVal.trim() === "") return true;
      const cellVal = String(row?.[col.key] ?? "").toLowerCase();
      return cellVal.includes(filterVal.toLowerCase());
    })
  );

  // ── MOBILE: card list ────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <View style={styles.cardList}>
        {filteredData.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No clients match the filters.</Text>
          </View>
        ) : (
          filteredData.map((row: any, i: number) => {
            const isActive = String(row?.status ?? "").toUpperCase() === "ACTIVE"
            const isPaid   = String(row?.payment_status ?? "").toUpperCase() === "PAID"

            return (
              <View key={i} style={styles.clientCard}>

                {/* TOP: Restaurant name + badges */}
                <View style={styles.cardHeader}>
                  <Text style={styles.restaurantName} numberOfLines={2}>
                    {row?.restaurant_name || row?.name || `Client ${i + 1}`}
                  </Text>
                  <View style={styles.badges}>
                    <View style={[styles.badge, isActive ? styles.badgeActive : styles.badgeInactive]}>
                      <Text style={[styles.badgeText, isActive ? styles.badgeTextActive : styles.badgeTextInactive]}>
                        {row?.status || "—"}
                      </Text>
                    </View>
                    <View style={[styles.badge, isPaid ? styles.badgePaid : styles.badgeUnpaid]}>
                      <Text style={[styles.badgeText, isPaid ? styles.badgeTextPaid : styles.badgeTextUnpaid]}>
                        {row?.payment_status || "—"}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* DIVIDER */}
                <View style={styles.divider} />

                {/* DETAILS GRID */}
                <View style={styles.detailsGrid}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>👤 Client Name</Text>
                    <Text style={styles.detailValue} numberOfLines={1}>
                      {row?.client_name || row?.contact_name || "—"}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>🏙 City</Text>
                    <Text style={styles.detailValue} numberOfLines={1}>
                      {row?.city || "—"}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>📞 Phone</Text>
                    <Text style={styles.detailValue} numberOfLines={1}>
                      {row?.phone || row?.phone_number || "—"}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>✉️ Email</Text>
                    <Text style={styles.detailValue} numberOfLines={1}>
                      {row?.email || "—"}
                    </Text>
                  </View>
                </View>

                {/* INFO BUTTON */}
                <TouchableOpacity
                  style={styles.infoBtn}
                  onPress={() => onInfoPress(row)}
                >
                  <Text style={styles.infoBtnText}>View Full Details →</Text>
                </TouchableOpacity>

              </View>
            )
          })
        )}
      </View>
    )
  }

  // ── DESKTOP: full table ──────────────────────────────────────────────────
  return (
    <Pressable style={styles.card} onPress={() => {}}>
      <View style={styles.tableWrapper}>

        <TableHeader
          columns={visibleColumns}
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        <ScrollView style={styles.bodyScroll}>
          <View style={{ minWidth: tableWidth }}>
            {filteredData.map((row: any, i: number) => (
              <TableRow
                key={i}
                row={row}
                columns={visibleColumns}
                onInfoPress={onInfoPress}
              />
            ))}
            {filteredData.length === 0 && (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No clients match the filters.</Text>
              </View>
            )}
          </View>
        </ScrollView>

      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({

  // ── Desktop ──
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  tableWrapper: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 10,
    overflow: "hidden",
  },
  bodyScroll: {
    maxHeight: 400,
  },
  empty: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: "#9ca3af",
  },

  // ── Mobile cards ──
  cardList: {
    gap: 14,
  },
  clientCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  restaurantName: {
    flex: 1,
    flexShrink: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#0f172a",
  },
  badges: {
    flexDirection: "row",
    gap: 6,
    flexShrink: 0,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  badgeActive:       { backgroundColor: "#dcfce7" },
  badgeTextActive:   { color: "#15803d" },
  badgeInactive:     { backgroundColor: "#fee2e2" },
  badgeTextInactive: { color: "#b91c1c" },
  badgePaid:         { backgroundColor: "#dbeafe" },
  badgeTextPaid:     { color: "#1d4ed8" },
  badgeUnpaid:       { backgroundColor: "#fef3c7" },
  badgeTextUnpaid:   { color: "#b45309" },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  detailItem: {
    width: "47%",
    gap: 2,
  },
  detailLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 13,
    color: "#1e293b",
    fontWeight: "500",
  },
  infoBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  infoBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
});