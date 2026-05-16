import {
  View,
  Modal,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";

import { getDrafts, deleteDraft } from "@/utils/draftstorage";
import { DRAFT_KEYS } from "@/constants/draftkeys";

export default function SavedDraftsScreen({ navigation }) {
  const [drafts, setDrafts] = useState([]);
  const { width } = useWindowDimensions();

  // Breakpoints
  const isSmallPhone = width < 360;
  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;
  const isDesktop = width >= 1024;

  const loadDrafts = async () => {
    console.log("=== LOAD DRAFTS TRIGGERED ===");
    const data = await getDrafts(DRAFT_KEYS.ADD_NEW_CLIENT);
    console.log("Drafts loaded:", JSON.stringify(data, null, 2));
    setDrafts(data);
  };
  const handleDeleteConfirm = async () => {
    if (!selectedDraftId) return;
  
    setIsDeleting(true);
  
    try {
      await deleteDraft(
        DRAFT_KEYS.ADD_NEW_CLIENT,
        selectedDraftId
      );
  
      setDeleteModalVisible(false);
  
      // refresh drafts list
      loadDrafts();
    } catch (err) {
      console.log("Delete failed", err);
    } finally {
      setIsDeleting(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      loadDrafts();
    }, [])
  );

  const handleOpenDraft = (draft) => {
    navigation.navigate("ClientOnboarding", {
      draftId: draft.id,
    });
  };

  const handleDelete = async (id) => {
    try {
      console.log("🗑 Deleting draft id:", id);

      setDrafts((prev) => prev.filter((d) => d.id !== id));

      await deleteDraft(DRAFT_KEYS.ADD_NEW_CLIENT, id);

      console.log("✅ Draft deleted:", id);
    } catch (err) {
      console.error("❌ Delete error:", err);
      loadDrafts();
    }
  };
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedDraftId, setSelectedDraftId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const getDraftDisplayName = (item) =>
    item.data?.draft_label ||
    item.data?.restaurant_brand_name ||
    "Untitled";

  const renderItem = ({ item }) => {
    const displayName = getDraftDisplayName(item);

    // On small phones: stack name/date + buttons vertically
    // On tablets/desktop: show horizontal row
    if (isSmallPhone) {
      return (
        <View style={[styles.card, styles.cardSmallPhone]}>
          <Text style={[styles.draftName, styles.draftNameSmall]} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.draftDate}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
          <View style={styles.cardBtnsStack}>
          <Pressable
  style={({ pressed }) => [
    styles.actionBtn,
    styles.deleteBtn,
    pressed && styles.deleteBtnPressed
  ]}
  onPress={() => {
    setSelectedDraftId(item.id);
    setDeleteModalVisible(true);
  }}
>
              <Text style={styles.openBtnIcon}>{"→"}</Text>
              <Text style={styles.openBtnText}>Open</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.actionBtn, styles.deleteBtn, pressed && styles.deleteBtnPressed, styles.btnFull]}
onPress={() => {
  setSelectedDraftId(item.id);
  setDeleteModalVisible(true);
}}            >
              <Text style={styles.deleteBtnIcon}>{"🗑"}</Text>
              <Text style={styles.deleteBtnText}>Delete</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    // Default: horizontal layout (mobile, tablet, desktop)
    return (
      <View style={[
        styles.card,
        isTablet && styles.cardTablet,
        isDesktop && styles.cardDesktop,
      ]}>
        <View style={styles.cardLeft}>
          <Text style={[styles.draftName, isTablet && styles.draftNameTablet]} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={[styles.draftDate, isTablet && styles.draftDateTablet]}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>

        <View style={styles.cardRight}>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, styles.openBtn, pressed && styles.openBtnPressed]}
            onPress={() => handleOpenDraft(item)}
          >
            <Text style={styles.openBtnIcon}>{"→"}</Text>
            <Text style={styles.openBtnText}>Open</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, styles.deleteBtn, pressed && styles.deleteBtnPressed]}
            onPress={() => {
              setSelectedDraftId(item.id);
              setDeleteModalVisible(true);
            }}          >
            <Text style={styles.deleteBtnIcon}>{"🗑"}</Text>
            <Text style={styles.deleteBtnText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  // ── Tablet/desktop: 2-column grid wrapper ─────────────────────────────────
  const renderGrid = () => {
    if (!isTablet && !isDesktop) {
      return (
        <FlatList
          data={drafts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      );
    }

    // Grid: 2 columns on tablet, 3 on large desktop
    const numCols = isDesktop && width >= 1280 ? 3 : 2;
    return (
      <FlatList
        data={drafts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, styles.listGrid]}
        numColumns={numCols}
        key={`grid-${numCols}`}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={numCols > 1 ? styles.gridRow : undefined}
      />
    );
  };

  return (
    <View style={styles.screen}>
      {/* PAGE HEADER */}
      <View style={[styles.pageHeader, isSmallPhone && styles.pageHeaderSmall]}>
        <Text style={[styles.pageTitle, isSmallPhone && styles.pageTitleSmall]}>
          Saved Drafts
        </Text>
        {drafts.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{drafts.length}</Text>
          </View>
        )}
      </View>

      {drafts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>{"📄"}</Text>
          <Text style={styles.emptyTitle}>No drafts yet</Text>
          <Text style={styles.emptySubtitle}>
            Save a draft from the onboarding form to see it here.
          </Text>
        </View>
      ) : (
        renderGrid()
      )}
      <Modal
  visible={deleteModalVisible}
  transparent
  animationType="fade"
  onRequestClose={() => setDeleteModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    <View style={[styles.modalCard, styles.deleteModalCard]}>

      <View style={styles.deleteIconWrap}>
        <View style={styles.deleteIconCircle}>
          <Text style={styles.deleteIconEmoji}>🗑️</Text>
        </View>

        <Text style={styles.deleteModalTitle}>
          Delete Draft?
        </Text>
      </View>

      <Text style={styles.deleteModalBody}>
        This will permanently remove the saved draft.
        This action cannot be undone.
      </Text>

      <View style={[styles.modalFooter, styles.deleteModalFooter]}>

        <Pressable
          style={[
            styles.modalBtnCancel,
            styles.deleteModalCancelBtn,
          ]}
          onPress={() => setDeleteModalVisible(false)}
        >
          <Text style={styles.modalBtnCancelText}>
            Cancel
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.deleteConfirmBtn,
            isDeleting && styles.deleteConfirmBtnDisabled,
          ]}
          onPress={handleDeleteConfirm}
        >
          <Text style={styles.deleteConfirmBtnText}>
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </Text>
        </Pressable>

      </View>
    </View>
  </View>
</Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },

  // ── Page header ─────────────────────────────────────────────────────────────
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
  },
  pageHeaderSmall: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },
  pageTitleSmall: {
    fontSize: 17,
  },
  countBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
  },
  countText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3730A3",
  },

  list: {
    padding: 14,
    gap: 12,
  },
  listGrid: {
    padding: 16,
  },
  gridRow: {
    gap: 12,
    justifyContent: "space-between",
  },

  // ── Card ─────────────────────────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderLeftWidth: 4,
    borderLeftColor: "#2f6fed",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 10,
  },
  // Small phone: vertical stacked card
  cardSmallPhone: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 10,
  },
  cardTablet: {
    borderRadius: 14,
    padding: 18,
    flex: 1,
    marginHorizontal: 4,
  },
  cardDesktop: {
    borderRadius: 14,
    padding: 18,
    flex: 1,
    marginHorizontal: 6,
  },

  // ── Left: name + date ────────────────────────────────────────────────────────
  cardLeft: {
    flex: 1,
    paddingRight: 12,
    gap: 4,
  },
  draftName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },
  draftNameSmall: {
    fontSize: 14,
  },
  draftNameTablet: {
    fontSize: 16,
  },
  draftDate: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  draftDateTablet: {
    fontSize: 13,
  },

  // ── Right: buttons ───────────────────────────────────────────────────────────
  cardRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },
  // Small phone: full-width stacked buttons
  cardBtnsStack: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  btnFull: {
    flex: 1,
    justifyContent: "center",
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },

  openBtn: {
    backgroundColor: "#EFF6FF",
    borderColor: "#BFDBFE",
  },
  openBtnPressed: {
    backgroundColor: "#DBEAFE",
  },
  openBtnIcon: {
    fontSize: 14,
    color: "#1D4ED8",
    lineHeight: 18,
  },
  openBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1D4ED8",
  },

  deleteBtn: {
    backgroundColor: "#FFF5F5",
    borderColor: "#FECACA",
  },
  deleteBtnPressed: {
    backgroundColor: "#FEE2E2",
  },
  deleteBtnIcon: {
    fontSize: 13,
    lineHeight: 18,
  },
  deleteBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#DC2626",
  },

  // ── Empty state ───────────────────────────────────────────────────────────────
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 60,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    paddingHorizontal: 40,
    lineHeight: 19,
  },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.48)",
      justifyContent: "center",
      alignItems: "center",
      padding: 16,
    },
    
    modalCard: {
      backgroundColor: "#fff",
      borderRadius: 16,
      padding: 20,
      elevation: 10,
      shadowColor: "#000",
      shadowOpacity: 0.22,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
    },
    
    modalFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
    },
    
    modalBtnCancel: {
      paddingVertical: 9,
      paddingHorizontal: 18,
      borderRadius: 9,
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#E5E7EB",
      backgroundColor: "#fff",
    },
    
    modalBtnCancelText: {
      fontSize: 13,
      fontWeight: "600",
      color: "#555",
    },
    
    deleteModalCard: {
      width: "100%",
      maxWidth: 400,
    },
    
    deleteIconWrap: {
      alignItems: "center",
      marginBottom: 14,
    },
    
    deleteIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: "#fee2e2",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    
    deleteIconEmoji: {
      fontSize: 24,
    },
    
    deleteModalTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: "#111",
      textAlign: "center",
    },
    
    deleteModalBody: {
      fontSize: 13,
      color: "#6b7280",
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 22,
      paddingHorizontal: 4,
    },
    
    deleteModalFooter: {
      justifyContent: "space-between",
    },
    
    deleteModalCancelBtn: {
      flex: 1,
      justifyContent: "center",
      marginRight: 8,
    },
    
    deleteConfirmBtn: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#dc2626",
    },
    
    deleteConfirmBtnDisabled: {
      backgroundColor: "#fca5a5",
    },
    
    deleteConfirmBtnText: {
      fontSize: 13,
      fontWeight: "700",
      color: "#fff",
  },
});