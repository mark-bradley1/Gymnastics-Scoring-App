import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Login details are kept so the parent stays signed in.
// Phones use secure storage. Web browsers have no secure storage, so the web preview uses localStorage.
const KEY = 'gymnastics_credentials';

const nativeStorage = {
  set: (value) => SecureStore.setItemAsync(KEY, value),
  get: () => SecureStore.getItemAsync(KEY),
  remove: () => SecureStore.deleteItemAsync(KEY),
};

const webStorage = {
  set: async (value) => window.localStorage.setItem(KEY, value),
  get: async () => window.localStorage.getItem(KEY),
  remove: async () => window.localStorage.removeItem(KEY),
};

const storage = Platform.OS === 'web' ? webStorage : nativeStorage;

export async function saveCredentials(creds) {
  await storage.set(JSON.stringify(creds));
}

export async function loadCredentials() {
  const raw = await storage.get();
  return raw ? JSON.parse(raw) : null;
}

export async function clearCredentials() {
  await storage.remove();
}
