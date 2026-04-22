import AsyncStorage from "@react-native-async-storage/async-storage";

/* ============================================================
     SINGLE STORAGE (NO PLATFORM BS)
============================================================ */

export const storage = {
  async get(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.log("Storage GET error:", error);
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.log("Storage SET error:", error);
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.log("Storage REMOVE error:", error);
    }
  },

  /* ============================================================
     JSON HELPERS
  ============================================================ */

  async getJSON<T = any>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.log("JSON parse error:", error);
      return null;
    }
  },

  async setJSON(key: string, value: any): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.log("JSON stringify error:", error);
    }
  },
};

/* ============================================================
     TOKEN HELPERS
============================================================ */

export const saveTokens = async (
  accessToken: string,
  refreshToken: string
) => {
  try {
    await storage.set("accessToken", accessToken);
    await storage.set("refreshToken", refreshToken);
    console.log("TOKENS SAVED");
  } catch (error) {
    console.log("Save token error:", error);
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return await storage.get("accessToken");
};

export const getRefreshToken = async (): Promise<string | null> => {
  return await storage.get("refreshToken");
};

export const clearTokens = async () => {
  try {
    await storage.remove("accessToken");
    await storage.remove("refreshToken");
    console.log("TOKENS CLEARED");
  } catch (error) {
    console.log("Clear token error:", error);
  }
};