import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'plancha-session-v3';

export const defaultSession = {
  selectedRecipes: {},
  shoppingChecked: {},
  customItems: [],
  orders: [],
};

export async function loadSession() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) return { ...defaultSession, ...JSON.parse(json) };
  } catch (e) {
    console.error('Load failed:', e);
  }
  return defaultSession;
}

export async function saveSession(session) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch (e) {
    console.error('Save failed:', e);
  }
}
