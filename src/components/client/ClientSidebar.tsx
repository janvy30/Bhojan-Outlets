import AsyncStorage from "@react-native-async-storage/async-storage"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "../../navigation"
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import Svg, { Path } from "react-native-svg"
import { useBreakpoint } from "../../hooks/usebreakpoint"

// import { useAuth } from "../../context/AuthContext"

const LAST_ROUTE_KEY = "lastClientRoute"
const SIDEBAR_WIDTH  = 240

const MENU = [
  { label: "Overview",          route: "ClientDashboard" },
  { label: "Outlet Management", route: "ClientOutlets"   },
  { label: "Users",             route: "ClientUsers"     },
  { label: "Reports",           route: "ClientReports"   },
  { label: "Access",            route: "ClientAccess"    },
  { label: "QR",                route: "ClientQr"        },
  { label: "Rewards",           route: "ClientRewards"   },
]

type ClientSidebarProps = {
  visible?: boolean
  onClose?: () => void
  onNavigate?: () => void
}

type MenuListProps = {
  pathname: string
  hoveredItem: string | null
  setHoveredItem: (r: string | null) => void
  handleNavigate: (r: string) => void
}

function MenuList({ pathname, hoveredItem, setHoveredItem, handleNavigate }: MenuListProps) {
  return (
    <>
      {MENU.map((item) => {
        const isActive  = pathname.toLowerCase().includes(
          item.route.toLowerCase().replace("client", "")
        )
        const isHovered = hoveredItem === item.route

        return (
          <TouchableOpacity
            key={item.route}
            style={[
              styles.menuItem,
              isActive               && styles.active,
              !isActive && isHovered && styles.hover,
            ]}
            onPress={() => handleNavigate(item.route)}
            {...(Platform.OS === "web"
              ? {
                  onMouseEnter: () => setHoveredItem(item.route),
                  onMouseLeave: () => setHoveredItem(null),
                }
              : {})}
            activeOpacity={0.75}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" style={styles.icon}>
              <Path
                d="M9 6l6 6-6 6"
                stroke={(isActive || isHovered) ? "#ffffff" : "#cbd5f5"}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.menuText}>{item.label}</Text>
          </TouchableOpacity>
        )
      })}
    </>
  )
}

export default function ClientSidebar({ visible = true, onClose, onNavigate }: ClientSidebarProps) {
  const router   = useRouter()
  const pathname = usePathname()
  const { isTabletOrUp } = useBreakpoint()

  const [hoveredItem, setHoveredItem]   = useState<string | null>(null)

  // modalMounted controls whether the Modal node exists in the tree at all.
  // Always starts false — only the phone path ever sets it true.
  const [modalMounted, setModalMounted] = useState(false)

  // Always start at 0. Animations drive them to 1 on open.
  const slideAnim    = useRef(new Animated.Value(0)).current
  const backdropAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // ── TABLET / DESKTOP ───────────────────────────────────────────────────
    // These sizes use the persistent static sidebar. Make sure no Modal ever
    // stays mounted if the device rotated from phone → tablet mid-session.
    if (isTabletOrUp) {
      slideAnim.setValue(0)
      backdropAnim.setValue(0)
      setModalMounted(false)
      return
    }

    // ── PHONE ──────────────────────────────────────────────────────────────
    if (visible) {
      // 1. Mount the Modal node
      setModalMounted(true)
      // 2. Wait one animation frame so the Modal has finished mounting in the
      //    native layer — this prevents the brief opaque-black flash on iOS.
      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue:         1,
            duration:        260,
            useNativeDriver: true,
          }),
          Animated.timing(backdropAnim, {
            toValue:         1,
            duration:        240,
            useNativeDriver: true,
          }),
        ]).start()
      })
    } else {
      // Animate out, then unmount
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue:         0,
          duration:        220,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue:         0,
          duration:        200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setModalMounted(false)
      })
    }
  }, [visible, isTabletOrUp])

  const handleNavigate = useCallback(async (route: string) => {
    onClose?.()
    onNavigate?.()
    try {
      await AsyncStorage.setItem(LAST_ROUTE_KEY, route)
    } catch (err) {
      console.log("SAVE ROUTE ERROR:", err)
    }
    setTimeout(() => router.replace(route), 50)
  }, [onClose, onNavigate, router])

  // ── TABLET / DESKTOP — static persistent sidebar ──────────────────────────
  // The parent layout places this in a flex row next to the content area.
  // No modal, no overlay, no backdrop. `visible` is ignored — always shown.
  if (isTabletOrUp) {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.title}> </Text>
        </View>
        <MenuList
          pathname={pathname}
          hoveredItem={hoveredItem}
          setHoveredItem={setHoveredItem}
          handleNavigate={handleNavigate}
        />
      </View>
    )
  }

  // ── PHONE — slide-in Modal drawer ─────────────────────────────────────────
  if (!modalMounted) return null

  const translateX = slideAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [-SIDEBAR_WIDTH, 0],
  })

  return (
    <Modal
      visible={modalMounted}
      transparent
      // "overFullScreen" forces a true full-screen overlay on iOS/iPadOS.
      // Without it, iPads use UIModalPresentationPageSheet and the modal
      // slides up from the bottom, ignoring animationType="none".
      presentationStyle="overFullScreen"
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/*
        backgroundColor: "transparent" prevents the brief native black frame
        iOS emits before the JS thread can run the opacity animation.
        pointerEvents="box-none" lets touches pass through the root container
        but still reach the backdrop + drawer children.
      */}
      <View style={styles.modalRoot} pointerEvents="box-none">

        {/* 1. Backdrop — covers the FULL screen including area right of drawer.
            pointerEvents="auto" + absoluteFill Pressable ensures the right-side
            content area absorbs all taps (no "shaded but clickable" bleed). */}
        <Animated.View
          style={[styles.backdrop, { opacity: backdropAnim }]}
          pointerEvents="auto"
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        {/* 2. Drawer panel — slides in from left */}
        <Animated.View
          style={[styles.drawerContainer, { transform: [{ translateX }] }]}
          pointerEvents="box-none"
        >
          <View style={styles.sidebar} pointerEvents="auto">
            <View style={styles.sidebarHeader}>
  <Text style={styles.title}>Client Portal</Text>
  <TouchableOpacity onPress={onClose} style={{ marginLeft: "auto" }}>
    <Text style={{ color: "#fff", fontSize: 20 }}>✕</Text>
  </TouchableOpacity>
</View>
            <MenuList
              pathname={pathname}
              hoveredItem={hoveredItem}
              setHoveredItem={setHoveredItem}
              handleNavigate={handleNavigate}
            />
          </View>
        </Animated.View>

      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  sidebar: {
    width:             SIDEBAR_WIDTH,
    height:            "100%",
    backgroundColor:   "#081f45",
    paddingTop: Platform.OS === "ios" ? 60 : 50,
    paddingHorizontal: 20,
  },

  sidebarHeader: {
    flexDirection: "row",
    alignItems:    "center",
    marginBottom:  30,
  },

  title: {
    color:      "#fff",
    fontSize:   20,
    fontWeight: "700",
  },

  menuItem: {
    flexDirection:     "row",
    alignItems:        "center",
    paddingVertical:   13,
    paddingHorizontal: 14,
    borderRadius:      12,
    marginBottom:      2,
  },

  active: {
    backgroundColor: "#3b5bff",
  },

  hover: {
    backgroundColor: "rgba(59, 91, 255, 0.12)",
  },

  icon: {
    marginRight: 14,
    opacity:     0.95,
  },

  menuText: {
    color:      "#fff",
    fontSize:   15,
    fontWeight: "500",
  },

  // ── Modal overlay (phone only) ─────────────────────────────────────────────

  modalRoot: {
    flex:            1,
    backgroundColor: "transparent", // stops iOS native opaque-black flash
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    zIndex: 1,
  },

  drawerContainer: {
    position: "absolute",
    top:      0,
    bottom:   0,
    left:     0,
    width:    SIDEBAR_WIDTH,
    zIndex:   2,
    shadowColor:   "#000",
    shadowOpacity: 0.28,
    shadowRadius:  18,
    shadowOffset:  { width: 5, height: 0 },
    elevation:     20,
  },
})