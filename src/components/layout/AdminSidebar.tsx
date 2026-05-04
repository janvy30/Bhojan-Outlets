import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter, usePathname } from "../../navigation";
import Svg, { Path, Rect, Circle } from "react-native-svg";

// ── Inline SVG Icons ──────────────────────────────────────────────────────────

function IconGrid({ color = "white" }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="7" height="7" rx="1" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Rect x="14" y="3" width="7" height="7" rx="1" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Rect x="3" y="14" width="7" height="7" rx="1" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Rect x="14" y="14" width="7" height="7" rx="1" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconCard({ color = "white" }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="5" width="20" height="14" rx="2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M2 10h20" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function IconDocument({ color = "white" }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M16 13H8M16 17H8M10 9H8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconPeople({ color = "white" }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="9" cy="7" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ── Nav config ────────────────────────────────────────────────────────────────

const navItems = [
  { label: "Dashboard",        icon: "grid",     path: "/admin/dashboard" },
  { label: "Subscriptions",    icon: "card",     path: "/admin/subscriptions" },
  { label: "Saved Drafts",     icon: "document", path: "/admin/saved-drafts" },
  { label: "Admin Management", icon: "people",   path: "/admin/manage-admins" },
];

function NavIcon({ name, color }: { name: string; color: string }) {
  switch (name) {
    case "grid":     return <IconGrid color={color} />;
    case "card":     return <IconCard color={color} />;
    case "document": return <IconDocument color={color} />;
    case "people":   return <IconPeople color={color} />;
    default:         return null;
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  console.log("[COMPONENT_RENDER] AdminSidebar render", { pathname });

  return (
    <View style={styles.container}>
      <Text style={styles.title}> </Text>

      <View style={styles.menu}>
        {navItems.map((item) => {
          const isActive = pathname.includes(item.path);

          return (
            <Pressable
              key={item.path}
              style={({ pressed }) => [
                styles.menuItem,
                isActive && styles.active,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                console.log("[RE_RENDER_TRIGGER] AdminSidebar navigate", {
                  from: pathname,
                  to: item.path,
                });
                router.push({ pathname: item.path });
              }}
            >
              <NavIcon name={item.icon} color="white" />
              <Text style={styles.item}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 30,
  },
  menu: {
    flex: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginVertical: 6,
    gap: 12,
  },
  active: {
    backgroundColor: "#2f55ff",
    borderRadius: 10,
  },
  pressed: {
    opacity: 0.7,
  },
  item: {
    color: "white",
    fontSize: 16,
  },
});