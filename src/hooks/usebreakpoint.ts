import { useWindowDimensions } from "react-native"

/**
 * Universal breakpoint hook — covers every device class:
 *
 *  isSmallPhone   < 360px   (small Android, iPhone SE)
 *  isMobile       < 480px
 *  isLargePhone   480–767   (large Android / iPhone Pro Max)
 *  isFoldable     600–767   (Z-Fold unfolded)
 *  isPhone        < 768     (all phones)
 *  isTablet       768–1023  (iPad mini, iPad, Android tablets)
 *  isLargeTablet  1024–1279 (iPad Pro, Surface)
 *  isDesktop      ≥ 1280
 *  isLargeDesk    ≥ 1920
 */
export function useBreakpoint() {
  const { width, height } = useWindowDimensions()

  const isSmallPhone  = width < 360
  const isMobile      = width < 480
  const isLargePhone  = width >= 480 && width < 768
  const isPhone       = width < 768
  const isFoldable    = width >= 600 && width < 768
  const isTablet      = width >= 768 && width < 1024
  const isLargeTablet = width >= 1024 && width < 1280
  const isDesktop     = width >= 1280
  const isLargeDesk   = width >= 1920
  const isPortrait    = height > width

  const isPhoneOrTablet = width < 1024
  const isTabletOrUp    = width >= 768
  const isDesktopOrUp   = width >= 1280

  // Grid columns
  const columns = isSmallPhone ? 1
    : isMobile      ? 1
    : isLargePhone  ? 1
    : isTablet      ? 2
    : isLargeTablet ? 3
    : 3

  // Sidebar: persistent only on tablet and up
  const showSidebar = isTabletOrUp

  // Font scale multiplier
  const fontScale = isSmallPhone ? 0.85
    : isMobile      ? 0.9
    : isLargePhone  ? 0.95
    : isTablet      ? 1
    : 1.05

  // Spacing tokens
  const spacing = {
    xs:  isPhone ? 4  : 6,
    sm:  isPhone ? 8  : 12,
    md:  isPhone ? 12 : 16,
    lg:  isPhone ? 16 : 24,
    xl:  isPhone ? 20 : 32,
    xxl: isPhone ? 24 : 48,
  }

  // Card padding
  const cardPadding = isSmallPhone ? 12
    : isMobile      ? 14
    : isLargePhone  ? 16
    : isTablet      ? 18
    : 20

  // Modal width (used by all modals)
  const modalWidth = isSmallPhone  ? "96%" as const
    : isMobile      ? "93%" as const
    : isLargePhone  ? "86%" as const
    : isTablet      ? 480
    : 520

  return {
    width,
    height,
    isSmallPhone,
    isMobile,
    isLargePhone,
    isPhone,
    isFoldable,
    isTablet,
    isLargeTablet,
    isDesktop,
    isLargeDesk,
    isPortrait,
    isPhoneOrTablet,
    isTabletOrUp,
    isDesktopOrUp,
    columns,
    showSidebar,
    fontScale,
    spacing,
    cardPadding,
    modalWidth,
  }
}