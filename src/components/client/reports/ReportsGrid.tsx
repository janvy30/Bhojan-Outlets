import { FlatList, StyleSheet, View } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"
import ReportCard from "./ReportCard"

export default function ReportsGrid({ reports, onView, onDownload, onEdit, onDelete }: any) {
  const { isSmallPhone, isMobile, isLargePhone, isFoldable, isTablet, isLargeTablet, isDesktop } = useBreakpoint()

  /**
   * Column count per device:
   * - Small phones / phones: 1
   * - Foldable open (600–767): 2
   * - Tablets (768–1023): 2
   * - Large tablet / iPad Pro (1024–1279): 3
   * - Desktop (1280+): 3
   */
  const numColumns = (() => {
    if (isSmallPhone)  return 1
    if (isMobile)      return 1
    if (isFoldable)    return 2   // 600–767
    if (isLargePhone)  return 1   // 480–599 still single column
    if (isTablet)      return 2
    if (isLargeTablet) return 3
    return 3
  })()

  const gap = isSmallPhone ? 10 : isMobile ? 12 : 16

  return (
    <FlatList
      data={reports}
      extraData={reports}
      keyExtractor={(item) => item.id}
      numColumns={numColumns}
      key={`grid-${numColumns}`}
      columnWrapperStyle={numColumns > 1 ? [styles.row, { gap }] : undefined}
      contentContainerStyle={[styles.grid, { gap: numColumns === 1 ? gap : 0 }]}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <View style={[
          styles.cardWrapper,
          numColumns > 1 && {
            flex: 1,
            // subtract gap from total to ensure proper fit
            maxWidth: `${Math.floor(100 / numColumns) - 1}%` as any,
          },
        ]}>
          <ReportCard
            report={item}
            onView={onView}
            onDownload={onDownload}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  grid: {
    paddingBottom: 40,
  },
  row: {
    justifyContent: "flex-start",
    marginBottom: 16,
  },
  cardWrapper: {
    width: "100%",
    marginBottom: 0,
  },
})