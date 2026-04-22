import { FlatList, StyleSheet, View, useWindowDimensions } from "react-native"
import ReportCard from "./ReportCard"

export default function ReportsGrid({
  reports,
  onView,
  onDownload,
  onEdit,
  onDelete,
}: any) {
  const { width } = useWindowDimensions()
  const numColumns = width < 768 ? 1 : width < 1024 ? 2 : 3  // ← define it

  return (
    <FlatList
      data={reports}
      extraData={reports}
      keyExtractor={(item) => item.id}
      numColumns={numColumns}
      key={numColumns}  // ← forces FlatList to re-render when columns change
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      contentContainerStyle={styles.grid}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <View style={[styles.cardWrapper, { width: `${Math.floor(100 / numColumns) - 2}%` }]}>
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
    gap: 16,
    marginBottom: 16,
  },
  cardWrapper: {
    marginBottom: 16,
  },
})