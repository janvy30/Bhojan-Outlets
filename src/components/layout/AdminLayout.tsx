import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import ProfileDropdown from "../common/ProfileDropdown";
import AdminSidebar from "../layout/AdminSidebar";

// ── Layout Context ────────────────────────────────────────────────────────────

export interface AdminLayoutContextValue {
  isMobile: boolean;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const AdminLayoutContext = React.createContext<AdminLayoutContextValue>({
  isMobile: false,
  sidebarOpen: true,
  toggleSidebar: () => {},
});

export function useAdminLayout(): AdminLayoutContextValue {
  return React.useContext(AdminLayoutContext);
}

// ── Inline SVG Icons ──────────────────────────────────────────────────────────

function IconMenu({ color = "#111827" }: { color?: string }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12h18M3 6h18M3 18h18"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ── Storage helpers ───────────────────────────────────────────────────────────

const SIDEBAR_KEY = "sidebar_open";

function storageGet(key: string): string | null {
  if (Platform.OS === "web") {
    try {
      return localStorage.getItem(key);
    } catch (error: any) {
      console.log("[RE_RENDER_TRIGGER] AdminLayout storageGet failed", {
        key,
        message: error?.message || String(error),
      });
    }
  }
  return null;
}

function storageSet(key: string, value: string) {
  if (Platform.OS === "web") {
    try {
      localStorage.setItem(key, value);
    } catch (error: any) {
      console.log("[RE_RENDER_TRIGGER] AdminLayout storageSet failed", {
        key,
        value,
        message: error?.message || String(error),
      });
    }
  }
}

// ── Error Boundary ────────────────────────────────────────────────────────────

class AdminLayoutSectionBoundary extends React.Component<
  { section: string; children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { section: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, message: error?.message || String(error) };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.log("[COMPONENT_RENDER] AdminLayout section crash", {
      section: this.props.section,
      error: error?.message || String(error),
      componentStack: errorInfo?.componentStack || "",
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.sectionCrash}>
          <Text style={styles.sectionCrashTitle}>
            Layout section failed: {this.props.section}
          </Text>
          <Text style={styles.sectionCrashText}>{this.state.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

// ── AdminHeader ───────────────────────────────────────────────────────────────

function AdminHeader({ toggleSidebar }: { toggleSidebar: () => void }) {
  const insets = useSafeAreaInsets();

  console.log("[COMPONENT_RENDER] AdminHeader render");

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 12),
          paddingLeft: Math.max(insets.left, 20),
          paddingRight: Math.max(insets.right, 20),
        },
      ]}
    >
      <View style={styles.headerLeft}>
        <Pressable
          onPress={toggleSidebar}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.5 }]}
        >
          <IconMenu color="#111827" />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>Super Admin</Text>
      </View>

      <View style={styles.dropdownWrapper}>
        <AdminLayoutSectionBoundary section="ProfileDropdown">
          <ProfileDropdown />
        </AdminLayoutSectionBoundary>
      </View>
    </View>
  );
}

// ── WebLayout ─────────────────────────────────────────────────────────────────

function WebLayout({
  children,
  open,
  isMobile,
  sidebarWidth,
  toggleSidebar,
}: {
  children: React.ReactNode;
  open: boolean;
  isMobile: boolean;
  sidebarWidth: number;
  toggleSidebar: () => void;
}) {
  console.log("[COMPONENT_RENDER] WebLayout render", { open, isMobile, sidebarWidth });

  return (
    <View style={styles.webRoot}>
      {!isMobile && open && (
        <View style={[styles.webSidebar, { width: sidebarWidth }]}>
          <AdminLayoutSectionBoundary section="AdminSidebar">
            <AdminSidebar />
          </AdminLayoutSectionBoundary>
        </View>
      )}

      {isMobile && open && (
        <>
          <Pressable style={styles.overlay} onPress={toggleSidebar} />
          <View style={[styles.mobileSidebar, { width: sidebarWidth }]}>
            <AdminLayoutSectionBoundary section="AdminSidebarMobile">
              <AdminSidebar />
            </AdminLayoutSectionBoundary>
          </View>
        </>
      )}

      <View style={styles.content}>
        <AdminHeader toggleSidebar={toggleSidebar} />
        {isMobile ? (
          <ScrollView
            style={styles.pageScrollMobile}
            contentContainerStyle={styles.pageScrollMobileContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <AdminLayoutSectionBoundary section="PageContent">
              {children}
            </AdminLayoutSectionBoundary>
          </ScrollView>
        ) : (
          <View style={styles.pageContent}>
            <AdminLayoutSectionBoundary section="PageContent">
              {children}
            </AdminLayoutSectionBoundary>
          </View>
        )}
      </View>
    </View>
  );
}
// ── NativeLayout ──────────────────────────────────────────────────────────────

function NativeLayout({
  children,
  open,
  isMobile,
  sidebarWidth,
  toggleSidebar,
}: {
  children: React.ReactNode;
  open: boolean;
  isMobile: boolean;
  sidebarWidth: number;
  toggleSidebar: () => void;
}) {
  const translateX = useRef(new Animated.Value(open ? 0 : -sidebarWidth)).current;
  const marginLeft = useRef(
    new Animated.Value(isMobile ? 0 : open ? sidebarWidth : 0)
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: open ? 0 : -sidebarWidth,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(marginLeft, {
        toValue: isMobile ? 0 : open ? sidebarWidth : 0,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isMobile, marginLeft, open, sidebarWidth, translateX]);

  return (
    <View style={styles.nativeRoot}>
      <Animated.View
        style={[
          styles.mobileSidebar,
          { width: sidebarWidth, transform: [{ translateX }] },
        ]}
      >
        <AdminSidebar />
      </Animated.View>

      {isMobile && open && (
        <Pressable style={styles.overlay} onPress={toggleSidebar} />
      )}

      <Animated.View style={[styles.content, { marginLeft }]}>
        <AdminHeader toggleSidebar={toggleSidebar} />
        {isMobile ? (
          <ScrollView
            style={styles.pageScrollMobile}
            contentContainerStyle={styles.pageScrollMobileContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.pageContent}>{children}</View>
        )}
      </Animated.View>
    </View>
  );
}

// ── AdminLayout ───────────────────────────────────────────────────────────────

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const sidebarWidth = isMobile ? Math.max(260, width * 0.7) : 260;

  const [open, setOpen] = useState<boolean>(() => {
    const saved = storageGet(SIDEBAR_KEY);
    if (saved !== null) {
      return isMobile ? false : saved === "true";
    }
    return !isMobile;
  });

  useEffect(() => {
    console.log("[COMPONENT_RENDER] AdminLayout mount", { platform: Platform.OS });
    return () => {
      console.log("[COMPONENT_RENDER] AdminLayout unmount", { platform: Platform.OS });
    };
  }, []);

  // Close sidebar when switching TO mobile view (e.g. window resize).
  // Intentionally excluded `open` from deps — we do NOT want this to fire
  // every time the user taps the hamburger button on mobile.
  const prevIsMobileRef = useRef(isMobile);
  useEffect(() => {
    const wasDesktop = !prevIsMobileRef.current;
    prevIsMobileRef.current = isMobile;
    if (isMobile && wasDesktop) {
      console.log("[STATE_UPDATE] AdminLayout auto-close sidebar on switch to mobile");
      setOpen(false);
    }
  }, [isMobile]);

  const toggleSidebar = useCallback(() => {
    setOpen((previous) => {
      const next = !previous;
      storageSet(SIDEBAR_KEY, String(next));
      console.log("[STATE_UPDATE] AdminLayout sidebar toggled", { next });
      return next;
    });
  }, []);

  console.log("[COMPONENT_RENDER] AdminLayout render", {
    platform: Platform.OS,
    open,
    isMobile,
    sidebarWidth,
  });

  const contextValue: AdminLayoutContextValue = {
    isMobile,
    sidebarOpen: open,
    toggleSidebar,
  };

  if (Platform.OS === "web") {
    return (
      <AdminLayoutContext.Provider value={contextValue}>
        <WebLayout
          open={open}
          isMobile={isMobile}
          sidebarWidth={sidebarWidth}
          toggleSidebar={toggleSidebar}
        >
          {children}
        </WebLayout>
      </AdminLayoutContext.Provider>
    );
  }

  return (
    <AdminLayoutContext.Provider value={contextValue}>
      <NativeLayout
        open={open}
        isMobile={isMobile}
        sidebarWidth={sidebarWidth}
        toggleSidebar={toggleSidebar}
      >
        {children}
      </NativeLayout>
    </AdminLayoutContext.Provider>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  webRoot: {
    flex: 1,
    flexDirection: "row",
    width: "100%" as any,
    minHeight: "100vh" as any,
    backgroundColor: "#f5f7fb",
  },
  nativeRoot: {
    flex: 1,
    flexDirection: "row",
    minHeight: "100%" as any,
    backgroundColor: "#f5f7fb",
  },
  mobileSidebar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#081f45",
    zIndex: 200,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    zIndex: 199,
  },
  content: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#f5f7fb",
    overflow: "visible",
  },
  webSidebar: {
    backgroundColor: "#081f45",
    borderRightWidth: 1,
    borderRightColor: "#0f2d5e",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
    zIndex: 9999,
    position: "relative",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
    minWidth: 0,
  },
  menuBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    flexShrink: 1,
  },
  dropdownWrapper: {
    position: "relative",
    zIndex: 10000,
    flexShrink: 0,
  },
  pageContent: {
    flex: 1,
    padding: 16,
    overflow: "visible",
  },
  pageScrollMobile: {
    flex: 1,
  },
  pageScrollMobileContent: {
    padding: 16,
    paddingBottom: 40,
    flexGrow: 1,
  },
  sectionCrash: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff7ed",
    borderWidth: 1,
    borderColor: "#fdba74",
  },
  sectionCrashTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#9a3412",
  },
  sectionCrashText: {
    marginTop: 8,
    color: "#7c2d12",
  },
});