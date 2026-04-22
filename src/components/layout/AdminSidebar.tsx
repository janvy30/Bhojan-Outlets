import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter, usePathname } from "../../navigation";
import { Ionicons } from "../../ui/icons";

const navItems = [
  { label: "Dashboard", icon: "grid-outline", path: "/admin/dashboard" },
  { label: "Subscriptions", icon: "card-outline", path: "/admin/subscriptions" },
  { label: "Saved Drafts", icon: "document-text-outline", path: "/admin/saved-drafts" },
  { label: "Admin Management", icon: "people-outline", path: "/admin/manage-admins" },
];

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  console.log("[COMPONENT_RENDER] AdminSidebar render", {
    pathname,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Super Admin</Text>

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
                router.push({
                  pathname: item.path,
                });
              }}
            >
              <Ionicons name={item.icon as any} size={20} color="white" />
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
