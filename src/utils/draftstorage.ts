import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Save NEW draft (append)
 */
export const saveDraft = async (key: string, data: any) => {
  try {
    const sanitized = JSON.parse(JSON.stringify(data));

    const existing = await AsyncStorage.getItem(key);

    // ✅ Strictly ensure drafts is always an array
    let drafts: any[] = [];
    if (existing) {
      const parsed = JSON.parse(existing);
      drafts = Array.isArray(parsed) ? parsed : [];
    }

    const newDraft = {
      id: Date.now().toString(),
      data: sanitized,
      createdAt: new Date().toISOString(),
    };

    const updatedDrafts = [newDraft, ...drafts];
    await AsyncStorage.setItem(key, JSON.stringify(updatedDrafts));

    console.log("✅ Draft saved. Total drafts:", updatedDrafts.length);
    return newDraft;

  } catch (error) {
    console.error("❌ Save Draft Error:", error);
    throw error;
  }
};

/**
 * Get all drafts
 */
export const getDrafts = async (key: string) => {
  try {
    const data = await AsyncStorage.getItem(key);
    if (!data) return [];

    const parsed = JSON.parse(data);

    // ✅ Always return array — never undefined or object
    return Array.isArray(parsed) ? parsed : [];

  } catch (error) {
    console.error("❌ Get Drafts Error:", error);
    return [];
  }
};

/**
 * Delete draft
 */
export const deleteDraft = async (key: string, id: string) => {
  try {
    const drafts = await getDrafts(key);
    const filtered = drafts.filter((d: any) => d.id !== id);
    await AsyncStorage.setItem(key, JSON.stringify(filtered));
  } catch (error) {
    console.error("❌ Delete Draft Error:", error);
  }
};

/**
 * Update draft
 */
export const updateDraft = async (key: string, updatedDraft: any) => {
  try {
    const sanitized = JSON.parse(JSON.stringify(updatedDraft));
    const drafts = await getDrafts(key);

    const newDrafts = drafts.map((d: any) =>
      d.id === sanitized.id ? sanitized : d
    );

    await AsyncStorage.setItem(key, JSON.stringify(newDrafts));
    console.log("✅ Draft updated:", sanitized.id);

  } catch (error) {
    console.error("❌ Update Draft Error:", error);
    throw error;
  }
};

/**
 * Clear ALL drafts for a key (utility for debugging)
 */
export const clearAllDrafts = async (key: string) => {
  try {
    await AsyncStorage.removeItem(key);
    console.log("🗑️ All drafts cleared for key:", key);
  } catch (error) {
    console.error("❌ Clear Drafts Error:", error);
  }
};