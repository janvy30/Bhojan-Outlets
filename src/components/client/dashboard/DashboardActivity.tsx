import { StyleSheet, Text, View } from "react-native";
import { useBreakpoint } from "../../../hooks/usebreakpoint";
import { useEffect, useState, useCallback } from "react";
import { getRecentActivity } from "../../../services/dashboardService";
import { useOutlet } from "../../../context/OutletContext";

export default function DashboardActivity() {
  const { isSmallPhone, isPhone, isTablet } = useBreakpoint();
  const { selectedOutlet } = useOutlet();

  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // stable function (no stale closure issues)
  const loadActivity = useCallback(async (outletId: string) => {
    try {
      setLoading(true);

      const data = await getRecentActivity(outletId);

      setActivities(data);
    } catch (err) {
      console.log("❌ Activity fetch failed:", err);
      setActivities([]); // safety
    } finally {
      setLoading(false);
    }
  }, []);

  // reacts to outlet change
  useEffect(() => {
    if (!selectedOutlet?.client_id) return;

    loadActivity(selectedOutlet.client_id);
  }, [selectedOutlet?.client_id, loadActivity]);

  const cardPadding = isSmallPhone ? 12 : isPhone ? 14 : isTablet ? 18 : 22;
  const titleSize = isSmallPhone ? 13 : isPhone ? 14 : 16;
  const mainSize = isSmallPhone ? 12 : isPhone ? 12 : 14;
  const timeSize = isSmallPhone ? 10 : 11;
  const dotSize = isSmallPhone ? 6 : 7;
  const dotMarginR = isSmallPhone ? 8 : 10;
  const rowGap = isSmallPhone ? 12 : isPhone ? 14 : 16;

  return (
    <View style={[styles.card, { padding: cardPadding }]}>
      <Text
        style={[
          styles.title,
          { fontSize: titleSize, marginBottom: isPhone ? 12 : 18 },
        ]}
      >
        Recent Activity
      </Text>

      {loading ? (
        <Text style={styles.emptyText}>Loading activity...</Text>
      ) : activities.length === 0 ? (
        <Text style={styles.emptyText}>No recent activity</Text>
      ) : (
        activities.map((item, i) => (
          <View
            key={item.id || i}
            style={[
              styles.activityRow,
              { marginBottom: i === activities.length - 1 ? 0 : rowGap },
            ]}
          >
            <View
              style={[
                styles.dot,
                {
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  marginRight: dotMarginR,
                  marginTop: 4,
                },
              ]}
            />

            <View style={styles.activityText}>
              <Text
                style={[styles.mainText, { fontSize: mainSize }]}
                numberOfLines={2}
              >
                {item.text}
              </Text>

              <Text style={[styles.time, { fontSize: timeSize }]}>
                {item.time}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  title: {
    fontWeight: "bold",
    color: "#111827",
  },
  activityRow: {
    flexDirection: "row",
  },
  dot: {
    backgroundColor: "#2563eb",
    flexShrink: 0,
  },
  activityText: {
    flex: 1,
  },
  mainText: {
    color: "#374151",
    fontWeight: "500",
  },
  time: {
    color: "#9ca3af",
    marginTop: 2,
  },
  emptyText: {
    color: "#9ca3af",
    fontSize: 12,
  },
});