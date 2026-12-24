import { NativeModules, Platform, Settings } from 'react-native';

interface NativePreferencesModule {
  getBoolean(key: string): Promise<boolean | null>;
  setBoolean(key: string, value: boolean): Promise<boolean>;
  getString(key: string): Promise<string | null>;
  setString(key: string, value: string): Promise<boolean>;
  remove(key: string): Promise<boolean>;
}

const nativePrefs: NativePreferencesModule | undefined =
  Platform.OS === 'android' ? NativeModules.AppPreferences : undefined;

const memoryFallback = new Map<string, string | boolean>();

export const STORAGE_KEYS = {
  HAS_COMPLETED_ONBOARDING: 'umrah_has_completed_onboarding',
  LANGUAGE: 'umrah_language',
  THEME_MODE: 'umrah_theme_mode',
  TAWAF_COUNT: 'umrah_tawaf_count',
  SAI_COUNT: 'umrah_sai_count',
  CURRENT_STEP: 'umrah_current_step',
  LAST_LATITUDE: 'umrah_last_latitude',
  LAST_LONGITUDE: 'umrah_last_longitude',
  LAST_TIMEZONE: 'umrah_last_timezone',
  UMRAH_STATE: 'umrah_tracker_state_v1',
  HAS_SEEN_DUAS_SWIPE_GUIDE: 'umrah_has_seen_duas_swipe_guide',
} as const;

export const getBoolean = async (key: string): Promise<boolean> => {
  try {
    if (Platform.OS === 'ios') {
      const value = Settings.get<boolean>(key);
      if (typeof value === 'boolean') {
        return value;
      }
      return Boolean(memoryFallback.get(key));
    }
    if (nativePrefs) {
      const value = await nativePrefs.getBoolean(key);
      return value === true;
    }
  } catch {
    // Fallback to in-memory map if native store is unavailable (e.g. Jest)
  }
  return memoryFallback.get(key) === true;
};

export const setBoolean = async (
  key: string,
  value: boolean,
): Promise<void> => {
  memoryFallback.set(key, value);
  try {
    if (Platform.OS === 'ios') {
      Settings.set({ [key]: value });
      return;
    }
    if (nativePrefs) {
      await nativePrefs.setBoolean(key, value);
    }
  } catch {
    // Keep memory value
  }
};

export const getString = async (key: string): Promise<string | null> => {
  try {
    if (Platform.OS === 'ios') {
      const value = Settings.get<string>(key);
      if (typeof value === 'string') {
        return value;
      }
      const fallback = memoryFallback.get(key);
      return typeof fallback === 'string' ? fallback : null;
    }
    if (nativePrefs) {
      return await nativePrefs.getString(key);
    }
  } catch {
    // Fallback to in-memory map if native store is unavailable
  }
  const fallback = memoryFallback.get(key);
  return typeof fallback === 'string' ? fallback : null;
};

export const setString = async (key: string, value: string): Promise<void> => {
  memoryFallback.set(key, value);
  try {
    if (Platform.OS === 'ios') {
      Settings.set({ [key]: value });
      return;
    }
    if (nativePrefs) {
      await nativePrefs.setString(key, value);
    }
  } catch {
    // Keep memory value
  }
};

export const removeKey = async (key: string): Promise<void> => {
  memoryFallback.delete(key);
  try {
    if (Platform.OS === 'ios') {
      Settings.set({ [key]: null });
      return;
    }
    if (nativePrefs) {
      await nativePrefs.remove(key);
    }
  } catch {
    // Ignore
  }
};
