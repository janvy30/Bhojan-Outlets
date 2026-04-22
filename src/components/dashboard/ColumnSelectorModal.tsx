import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useState } from "react";
import { MaterialIcons } from "../../ui/icons";
import { useDashboardContext } from "../../context/DashboardContext";

export default function ColumnSelectorModal({ visible, onClose }: any) {
  const { columns, setColumns } = useDashboardContext();
  const { height } = useWindowDimensions();
  const [dragFrom, setDragFrom] = useState<number | null>(null);

  // ✅ YOUR toggle logic — kept as-is (uses `selected` not `visible`)
  const toggle = (key: string) => {
    if (!columns) return;
    const updated = columns.map((col: any) =>
      col?.key === key ? { ...col, selected: !col.selected } : col
    );
    setColumns(updated);
  };

  // ✅ FROM REFERENCE: tap-to-pick-and-drop reordering
  const handleGrabOrDrop = (index: number) => {
    if (dragFrom === null) {
      setDragFrom(index);
    } else if (dragFrom === index) {
      setDragFrom(null);
    } else {
      const next = [...columns];
      const [moved] = next.splice(dragFrom, 1);
      next.splice(index, 0, moved);
      setColumns(next);
      setDragFrom(null);
    }
  };

  const showAll = () =>
    setColumns((prev: any[]) => prev.map((c) => ({ ...c, selected: true })));

  const hideAll = () =>
    setColumns((prev: any[]) => prev.map((c) => ({ ...c, selected: false })));

  if (!columns || columns.length === 0) return null;

  const visibleCount = columns.filter((c: any) => c.selected).length;
  const total = columns.length;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.modal, { maxHeight: height * 0.85 }]}>

          {/* ── HEADER ── */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Customize Columns</Text>
              <Text style={styles.subtitle}>
                {visibleCount} of {total} columns visible
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <MaterialIcons name="close" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* ── HINT BAR ── */}
          <View style={styles.hintBar}>
            <View style={styles.hintLeft}>
              <MaterialIcons name="info-outline" size={13} color="#9CA3AF" />
              <Text style={styles.hintText}>
                {dragFrom !== null
                  ? `"${columns[dragFrom]?.label}" picked — tap another row to move it`
                  : "Tap ☰ to pick a row · tap another ☰ to drop it there"}
              </Text>
            </View>
            <View style={styles.quickBtns}>
              <TouchableOpacity style={styles.quickBtn} onPress={showAll}>
                <Text style={styles.quickBtnText}>All</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── COLUMN LIST ── */}
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            {columns.map((col: any, index: number) => {
              const isPicked = dragFrom === index;
              const isDropTarget = dragFrom !== null && dragFrom !== index;

              return (
                <View
                  key={col.key}
                  style={[
                    styles.row,
                    index === total - 1 && styles.rowLast,
                    isPicked && styles.rowPicked,
                    isDropTarget && styles.rowDropTarget,
                  ]}
                >
                  {/* DRAG HANDLE */}
                  <TouchableOpacity
                    style={[styles.handle, isPicked && styles.handleActive]}
                    onPress={() => handleGrabOrDrop(index)}
                    activeOpacity={0.6}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <MaterialIcons
                      name="drag-indicator"
                      size={22}
                      color={isPicked ? "#2563EB" : "#C4CDD6"}
                    />
                  </TouchableOpacity>

                  {/* CHECKBOX — uses your `selected` field */}
                  <TouchableOpacity
                    style={[styles.checkbox, col.selected && styles.checkboxOn]}
                    onPress={() => toggle(col.key)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {col.selected && (
                      <MaterialIcons name="check" size={13} color="#fff" />
                    )}
                  </TouchableOpacity>

                  {/* LABEL */}
                  <Text
                    style={[
                      styles.rowLabel,
                      !col.selected && styles.rowLabelOff,
                      isPicked && styles.rowLabelPicked,
                    ]}
                    numberOfLines={1}
                  >
                    {col.label}
                  </Text>

                  {/* DROP TARGET BUTTON */}
                  {isDropTarget && (
                    <TouchableOpacity
                      style={styles.dropHereBtn}
                      onPress={() => handleGrabOrDrop(index)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.dropHereText}>Drop here</Text>
                    </TouchableOpacity>
                  )}

                  {/* VISIBLE TAG */}
                  {col.selected && !isDropTarget && (
                    <View style={styles.visibleTag}>
                      <View style={styles.visibleDot} />
                      <Text style={styles.visibleTagText}>Visible</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          {/* ── FOOTER ── */}
          <View style={styles.footer}>
            <Text style={styles.footerNote}>
              {dragFrom !== null
                ? "Tap a row's ☰ to place it"
                : `${visibleCount} column${visibleCount !== 1 ? "s" : ""} will show`}
            </Text>
            <View style={styles.footerBtns}>
              {dragFrom !== null && (
                <TouchableOpacity
                  style={styles.cancelDragBtn}
                  onPress={() => setDragFrom(null)}
                >
                  <Text style={styles.cancelDragText}>Cancel</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.applyBtn} onPress={onClose}>
                <MaterialIcons name="check" size={15} color="#fff" />
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modal: {
    width: 420,
    maxWidth: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "column",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  hintBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 8,
    minHeight: 42,
  },
  hintLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  hintText: {
    fontSize: 11,
    color: "#9CA3AF",
    flex: 1,
  },
  quickBtns: {
    flexDirection: "row",
    gap: 6,
  },
  quickBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  quickBtnText: {
    fontSize: 11,
    color: "#374151",
    fontWeight: "500",
  },
  list: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContent: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#fff",
    minHeight: 52,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowPicked: {
    backgroundColor: "#EFF6FF",
    borderLeftWidth: 3,
    borderLeftColor: "#2563EB",
  },
  rowDropTarget: {
    backgroundColor: "#F0FDF4",
    borderLeftWidth: 3,
    borderLeftColor: "#16A34A",
  },
  handle: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 6,
    flexShrink: 0,
  },
  handleActive: {
    backgroundColor: "#EFF6FF",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#D1D5DB",
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  checkboxOn: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  rowLabelOff: {
    color: "#B0BAC4",
  },
  rowLabelPicked: {
    color: "#2563EB",
    fontWeight: "600",
  },
  dropHereBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  dropHereText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#16A34A",
  },
  visibleTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    backgroundColor: "#F0FDF4",
  },
  visibleDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#16A34A",
  },
  visibleTagText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#16A34A",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
  footerNote: {
    fontSize: 12,
    color: "#9CA3AF",
    flex: 1,
    marginRight: 12,
  },
  footerBtns: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  cancelDragBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  cancelDragText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    elevation: 3,
  },
  applyBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});
