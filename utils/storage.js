import AsyncStorage from "@react-native-async-storage/async-storage";

export const storage = {
  get: async (key) => {
    try {
      const val = await AsyncStorage.getItem(key);
      return val ? { value: val } : null;
    } catch {
      return null;
    }
  },
  set: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
      return true;
    } catch {
      return null;
    }
  },
  delete: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch {
      return null;
    }
  },
};
