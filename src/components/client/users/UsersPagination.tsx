import { StyleSheet, Text, TouchableOpacity, View, Platform } from "react-native"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

type Props = {
  page:       number
  setPage:    (p: number) => void
  totalPages: number
}
 
export default function UsersPagination({ page, setPage, totalPages }: Props) {
  const { isSmallPhone, isMobile } = useBreakpoint()

  const safe       = isNaN(totalPages) || totalPages < 1 ? 1 : totalPages
  const hasPrev    = page > 1
  const hasNext    = page < safe

  const btnPadV = isSmallPhone ? 7 : 9
  const btnPadH = isSmallPhone ? 12 : isMobile ? 16 : 20
  const fontSize = isSmallPhone ? 12 : 14
 
  return (
    <View
      style={[
        styles.container,
        styles.fixedFooter
      ]}
      >
      <TouchableOpacity
        style={[
          styles.btn,
          { paddingVertical: btnPadV, paddingHorizontal: btnPadH },
          !hasPrev && styles.btnDisabled,
        ]}
        onPress={() => { if (hasPrev) setPage(page - 1) }}
        disabled={!hasPrev}
        activeOpacity={0.7}
      >
        <Text style={[styles.btnText, { fontSize }, !hasPrev && styles.btnTextDisabled]}>
          {"‹  Prev"}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.pageText, { fontSize }]}>
        Page {page} of {safe}
      </Text>

      <TouchableOpacity
        style={[
          styles.btn,
          { paddingVertical: btnPadV, paddingHorizontal: btnPadH },
          !hasNext && styles.btnDisabled,
        ]}
        onPress={() => { if (hasNext) setPage(page + 1) }}
        disabled={!hasNext}
        activeOpacity={0.7}
      >
        <Text style={[styles.btnText, { fontSize }, !hasNext && styles.btnTextDisabled]}>
          {"Next  ›"}
        </Text>
      </TouchableOpacity>

    </View>
  )
}
 
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  btn: {
    borderWidth: 1,
    borderColor: "#2563EB",
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  btnDisabled: {
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  btnText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  fixedFooter: {
  position: "absolute",   // works on mobile + web
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: "#ffffff",
  paddingVertical: 12,
  paddingHorizontal: 16,
  borderTopWidth: 1,
  borderTopColor: "#E5E7EB",
  zIndex: 999,
  elevation: 10,
},
  btnTextDisabled: {
    color: "#D1D5DB",
  },
  pageText: {
    color: "#374151",
    fontWeight: "500",
  },
})
 