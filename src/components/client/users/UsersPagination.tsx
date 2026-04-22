import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
 
type Props = {
  page:       number
  setPage:    (p: number) => void
  totalPages: number
}
 
export default function UsersPagination({ page, setPage, totalPages }: Props) {
 
  const safe       = isNaN(totalPages) || totalPages < 1 ? 1 : totalPages
  const hasPrev    = page > 1
  const hasNext    = page < safe
 
  return (
    <View style={styles.container}>
 
      <TouchableOpacity
        style={[styles.btn, !hasPrev && styles.btnDisabled]}
        onPress={() => { if (hasPrev) setPage(page - 1) }}
        disabled={!hasPrev}
        activeOpacity={0.7}
      >
        <Text style={[styles.btnText, !hasPrev && styles.btnTextDisabled]}>
          {"‹  Prev"}
        </Text>
      </TouchableOpacity>
 
      <Text style={styles.pageText}>
        Page {page} of {safe}
      </Text>
 
      <TouchableOpacity
        style={[styles.btn, !hasNext && styles.btnDisabled]}
        onPress={() => { if (hasNext) setPage(page + 1) }}
        disabled={!hasNext}
        activeOpacity={0.7}
      >
        <Text style={[styles.btnText, !hasNext && styles.btnTextDisabled]}>
          {"Next  ›"}
        </Text>
      </TouchableOpacity>
 
    </View>
  )
}
 
const styles = StyleSheet.create({
  container: {
    flexDirection:     "row",
    justifyContent:    "space-between",
    alignItems:        "center",
    marginTop:         20,
    paddingHorizontal: 4
  },
  btn: {
    paddingVertical:   9,
    paddingHorizontal: 20,
    borderWidth:       1,
    borderColor:       "#2563EB",
    borderRadius:      6,
    backgroundColor:   "#fff"
  },
  btnDisabled: {
    borderColor:     "#E5E7EB",
    backgroundColor: "#F9FAFB"
  },
  btnText: {
    color:      "#2563EB",
    fontWeight: "600",
    fontSize:   14
  },
  btnTextDisabled: {
    color: "#D1D5DB"
  },
  pageText: {
    fontSize:   14,
    color:      "#374151",
    fontWeight: "500"
  }
})
 