import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
} from "react-native";
import { useRef } from "react";

export default function PlanCard({
  plan,
  pricing,
  selectedCycle,
  isSelected = false,
  onSelect = () => {},
}: any) {

  const scale = useRef(new Animated.Value(1)).current;

  const isPro = plan.plan_name?.toLowerCase() === "pro";

  return (
    <Animated.View
      style={[
        styles.card,
        isPro && styles.highlightCard,
        isSelected && styles.selectedCard, // ✅ selection
        { transform: [{ scale }] },
      ]}
    >
      <Pressable
        onPress={onSelect} // ✅ selection trigger
        onPressIn={() => {
          Animated.spring(scale, {
            toValue: 0.96,
            useNativeDriver: true,
          }).start();
        }}
        onPressOut={() => {
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
        }}
      >
        {/* PLAN NAME */}
        <Text style={styles.planName}>
          {plan.plan_name}
        </Text>

        {/* PRICE */}
        <Text style={styles.price}>
          ₹{pricing.finalPrice}
          <Text style={styles.cycle}>
            {" "} / {selectedCycle}
          </Text>
        </Text>

        {/* DISCOUNT */}
        {pricing.discount > 0 && (
          <Text style={styles.strike}>
            ₹{pricing.originalPrice} ({pricing.discount}% OFF)
          </Text>
        )}

        {/* FEATURES */}
        <View style={styles.features}>
          {Object.keys(plan.actions || {}).map((module) => (
            <Text key={module} style={styles.featureItem}>
              ✓ {module}
            </Text>
          ))}
        </View>

        {/* OPTIONAL: SELECTED LABEL (clean UX, not ugly) */}
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Text style={styles.selectedText}>Selected</Text>
          </View>
        )}

      </Pressable>
    </Animated.View>
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  card: {
    width: "32%", //   DO NOT TOUCH (grid depends on this)
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },

    elevation: 5,
  },

  highlightCard: {
    borderWidth: 2,
    borderColor: "#2f6fed",
    transform: [{ scale: 1.03 }],
  },

  /* ✅ NEW (clean selection, not breaking design) */
  selectedCard: {
    borderWidth: 2,
    borderColor: "#16a34a",
  },

  selectedBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#16a34a",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  selectedText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },

  planName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
  },

  price: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 10,
  },

  cycle: {
    color: "#6b7280",
    fontSize: 14,
  },

  strike: {
    color: "#47ef44",
    marginBottom: 8,
  },

  features: {
    marginTop: 10,
  },

  featureItem: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 6,
  },
});