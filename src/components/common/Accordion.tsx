import {
  View,
  Text,
  Pressable,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import Svg, { Path, Polyline } from "react-native-svg";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

// Inline SVG chevron icons
function ChevronUp({ size = 20, color = "#333" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="18 15 12 9 6 15"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ChevronDown({ size = 20, color = "#333" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="6 9 12 15 18 9"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function Accordion({
  title,
  children,
  isOpen,
  onToggle,
  hasError,
}: {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  hasError?: boolean;
}) {
  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  return (
    <View
      style={[
        styles.container,
        hasError && { borderWidth: 2, borderColor: "red" },
      ]}
    >
      <Pressable style={styles.header} onPress={handleToggle}>
        <Text style={[styles.title, hasError && { color: "red" }]}>
          {title}
        </Text>

        {isOpen ? (
          <ChevronUp size={20} color="#333" />
        ) : (
          <ChevronDown size={20} color="#333" />
        )}
      </Pressable>

      <View style={[styles.body, !isOpen && { display: "none" }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
    elevation: 2,
  },
  header: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  body: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
});