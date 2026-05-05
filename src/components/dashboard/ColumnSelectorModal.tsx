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
import { useState, useEffect } from "react";
import Svg, { Path, Line } from "react-native-svg";
import { useDashboardContext } from "../../context/DashboardContext";

// ── Inline SVG Icons ──────────────────────────────────────────────────────────

function IconClose({ size = 18, color = "#6B7280" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconInfo({ size = 13, color = "#9CA3AF" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 16v-4M12 8h.01" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IconDragIndicator({ size = 22, color = "#C4CDD6" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM15 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM9 12a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM15 12a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM9 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM15 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill={color} />
    </Svg>
  );
}

function IconCheck({ size = 13, color = "#fff" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ColumnSelectorModal({ visible, onClose }: any) {
  const { columns, setColumns } = useDashboardContext();
  const { width, height } = useWindowDimensions();
  
  // LOCAL STATE for temporary changes - not affecting dashboard yet
  const [tempColumns, setTempColumns] = useState<any[]>([]);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Reset temporary state when modal opens (copy original columns)
  useEffect(() => {
    if (visible && columns) {
      // Deep copy original columns to temporary state
      setTempColumns(JSON.parse(JSON.stringify(columns)));
      setDragFrom(null);
      setHasChanges(false);
    }
  }, [visible, columns]);

  // Responsive sizing
  const isSmallPhone = width < 360;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  // Modal width: full-width on phones, constrained on tablets/desktop
  const modalWidth = isMobile
    ? Math.min(width - 24, 400)
    : isTablet
    ? Math.min(width * 0.6, 480)
    : 440;

  // Modal max height: taller on desktop
  const modalMaxHeight = isMobile
    ? height * 0.88
    : height * 0.80;

  // Toggle column visibility on TEMP state only
  const toggle = (key: string) => {
    if (!tempColumns) return;
    const updated = tempColumns.map((col: any) =>
      col?.key === key ? { ...col, selected: !col.selected } : col
    );
    setTempColumns(updated);
    setHasChanges(true);
  };

  // Handle drag/drop on TEMP state only
  const handleGrabOrDrop = (index: number) => {
    if (dragFrom === null) {
      setDragFrom(index);
    } else if (dragFrom === index) {
      setDragFrom(null);
    } else {
      const next = [...tempColumns];
      const [moved] = next.splice(dragFrom, 1);
      next.splice(index, 0, moved);
      setTempColumns(next);
      setDragFrom(null);
      setHasChanges(true);
    }
  };

  // Show all columns on TEMP state only
  const showAll = () => {
    setTempColumns((prev: any[]) => prev.map((c) => ({ ...c, selected: true })));
    setHasChanges(true);
  };

  // APPLY changes - only now update the actual dashboard context
  const handleApply = () => {
    if (hasChanges && tempColumns) {
      setColumns(tempColumns);
    }
    onClose();
  };

  // Cancel changes - just close without saving
  const handleCancel = () => {
    setDragFrom(null);
    setHasChanges(false);
    onClose();
  };

  if (!tempColumns || tempColumns.length === 0) return null;

  const visibleCount = tempColumns.filter((c: any) => c.selected).length;
  const total = tempColumns.length;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.overlayBackdrop} onPress={handleCancel} activeOpacity={1} />

        <View
          style={[
            styles.modal,
            {
              width: modalWidth,
              maxHeight: modalMaxHeight,
            },
            isMobile && styles.modalMobile,
          ]}
        >
          {/* DRAG HANDLE (mobile bottom-sheet indicator) */}
          {isMobile && <View style={styles.dragHandle} />}

          {/* HEADER */}
          <View style={[styles.header, isSmallPhone && styles.headerCompact]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, isSmallPhone && styles.titleSmall]}>
                Customize Columns
              </Text>
              <Text style={styles.subtitle}>
                {visibleCount} of {total} columns visible
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.closeBtn, isSmallPhone && styles.closeBtnSmall]}
              onPress={handleCancel}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <IconClose size={isSmallPhone ? 16 : 18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* HINT BAR */}
          <View style={[styles.hintBar, isSmallPhone && styles.hintBarCompact]}>
            <View style={styles.hintLeft}>
              <IconInfo size={13} color="#9CA3AF" />
              <Text style={[styles.hintText, isSmallPhone && styles.hintTextSmall]} numberOfLines={2}>
                {dragFrom !== null
                  ? `"${tempColumns[dragFrom]?.label}" picked — tap another row to move it`
                  : "Tap ☰ to pick a row · tap another ☰ to drop it there"}
              </Text>
            </View>
            <View style={styles.quickBtns}>
              <TouchableOpacity style={styles.quickBtn} onPress={showAll}>
                <Text style={styles.quickBtnText}>All</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* COLUMN LIST */}
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            {tempColumns.map((col: any, index: number) => {
              const isPicked = dragFrom === index;
              const isDropTarget = dragFrom !== null && dragFrom !== index;

              return (
                <View
                  key={col.key}
                  style={[
                    styles.row,
                    isSmallPhone && styles.rowCompact,
                    index === total - 1 && styles.rowLast,
                    isPicked && styles.rowPicked,
                    isDropTarget && styles.rowDropTarget,
                  ]}
                >
                  {/* DRAG HANDLE */}
                  <TouchableOpacity
                    style={[
                      styles.handle,
                      isSmallPhone && styles.handleSmall,
                      isPicked && styles.handleActive,
                    ]}
                    onPress={() => handleGrabOrDrop(index)}
                    activeOpacity={0.6}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <IconDragIndicator
                      size={isSmallPhone ? 18 : 22}
                      color={isPicked ? "#2563EB" : "#C4CDD6"}
                    />
                  </TouchableOpacity>

                  {/* CHECKBOX */}
                  <TouchableOpacity
                    style={[
                      styles.checkbox,
                      isSmallPhone && styles.checkboxSmall,
                      col.selected && styles.checkboxOn,
                    ]}
                    onPress={() => toggle(col.key)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {col.selected && <IconCheck size={isSmallPhone ? 11 : 13} color="#fff" />}
                  </TouchableOpacity>

                  {/* LABEL */}
                  <Text
                    style={[
                      styles.rowLabel,
                      isSmallPhone && styles.rowLabelSmall,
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
                  {col.selected && !isDropTarget && !isSmallPhone && (
                    <View style={styles.visibleTag}>
                      <View style={styles.visibleDot} />
                      <Text style={styles.visibleTagText}>Visible</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          {/* FOOTER - Just Cancel and Apply buttons */}
          <View style={[styles.footer, isSmallPhone && styles.footerCompact]}>
            <Text style={styles.footerNote} numberOfLines={1}>
              {dragFrom !== null
                ? "Tap a row's ☰ to place it"
                : `${visibleCount} column${visibleCount !== 1 ? "s" : ""} will show`}
            </Text>
            <View style={styles.footerBtns}>
              {/* Cancel button */}
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleCancel}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              
              {/* Apply button */}
              <TouchableOpacity
                style={[
                  styles.applyBtn, 
                  isSmallPhone && styles.applyBtnSmall,
                  !hasChanges && styles.disabledBtn
                ]}
                onPress={handleApply}
                disabled={!hasChanges}
              >
                <IconCheck size={isSmallPhone ? 13 : 15} color="#fff" />
                <Text style={[styles.applyBtnText, isSmallPhone && styles.applyBtnTextSmall]}>
                  Apply
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.50)",
    justifyContent: "center",
    alignItems: "center",
  },
  overlayBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  modal: {
    backgroundColor: "#fff",
    borderRadius: 18,
    overflow: "hidden",
    flexDirection: "column",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.28,
    shadowRadius: 40,
    elevation: 16,
  },
  modalMobile: {
    borderRadius: 20,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    width: "100%",
  },

  dragHandle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D1D5DB",
    marginTop: 10,
    marginBottom: 2,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
  headerCompact: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 3,
  },
  titleSmall: {
    fontSize: 15,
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
    flexShrink: 0,
  },
  closeBtnSmall: {
    width: 28,
    height: 28,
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
    minHeight: 44,
  },
  hintBarCompact: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    minHeight: 38,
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
  hintTextSmall: {
    fontSize: 10,
  },
  quickBtns: {
    flexDirection: "row",
    gap: 6,
    flexShrink: 0,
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
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#fff",
    minHeight: 52,
  },
  rowCompact: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
    minHeight: 46,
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
  handleSmall: {
    width: 24,
    height: 24,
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
  checkboxSmall: {
    width: 20,
    height: 20,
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
  rowLabelSmall: {
    fontSize: 13,
  },
  rowLabelOff: {
    color: "#B0BAC4",
  },
  rowLabelPicked: {
    color: "#2563EB",
    fontWeight: "600",
  },

  dropHereBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    flexShrink: 0,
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
    flexShrink: 0,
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
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
  footerCompact: {
    paddingHorizontal: 12,
    paddingVertical: 12,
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
    flexShrink: 0,
  },

  // Cancel button
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  cancelBtnText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },

  // Apply button
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#2563EB",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    elevation: 3,
  },
  applyBtnSmall: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  applyBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  applyBtnTextSmall: {
    fontSize: 13,
  },
  
  disabledBtn: {
    backgroundColor: "#9CA3AF",
    opacity: 0.6,
  },
});