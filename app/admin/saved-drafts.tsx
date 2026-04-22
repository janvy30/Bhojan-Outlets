import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";

import { getDrafts, deleteDraft } from "@/utils/draftstorage";
import { DRAFT_KEYS } from "@/constants/draftkeys";

export default function SavedDraftsScreen({ navigation }) {
  const [drafts, setDrafts] = useState([]);

  const loadDrafts = async () => {
    console.log("=== LOAD DRAFTS TRIGGERED ===");
    const data = await getDrafts(DRAFT_KEYS.ADD_NEW_CLIENT);
    console.log("Drafts loaded:", JSON.stringify(data, null, 2));
    setDrafts(data);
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

  const getDraftDisplayName = (item) =>
    item.data?.draft_label ||
    item.data?.restaurant_brand_name ||
    "Untitled";

  const renderItem = ({ item }) => {
    const displayName = getDraftDisplayName(item);

    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <Text style={styles.draftName} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.draftDate}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>

        <View style={styles.cardRight}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              styles.openBtn,
              pressed && styles.openBtnPressed,
            ]}
            onPress={() => handleOpenDraft(item)}
          >
            <Text style={styles.openBtnIcon}>{"→"}</Text>
            <Text style={styles.openBtnText}>Open</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              styles.deleteBtn,
              pressed && styles.deleteBtnPressed,
            ]}
            onPress={() => handleDelete(item.id)}
          >
            <Text style={styles.deleteBtnIcon}>{"🗑"}</Text>
            <Text style={styles.deleteBtnText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Saved Drafts</Text>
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
        <FlatList
          data={drafts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  pageTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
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
    padding: 16,
    gap: 12,
  },

  // ── Card: single horizontal row, name+date LEFT, buttons RIGHT ──────────────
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
  },

  // ── Left: name + date ───────────────────────────────────────────────────────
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
  draftDate: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },

  // ── Right: buttons ──────────────────────────────────────────────────────────
  cardRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
  },

  // Open — blue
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

  // Delete — red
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

  // ── Empty state ─────────────────────────────────────────────────────────────
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 60,
    gap: 8,
  },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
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
});