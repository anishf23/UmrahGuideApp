import {
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
  TurboModuleRegistry,
} from 'react-native';
import { getString, setString, STORAGE_KEYS } from './storage';

export interface GeoCoords {
  latitude: number;
  longitude: number;
}

export type LocationPermissionStatus =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable';

export interface LocationResult {
  coords: GeoCoords;
  timeZone: string;
  source: 'gps' | 'cache' | 'makkah_fallback';
  permissionStatus: LocationPermissionStatus;
}

interface GeolocationLike {
  setRNConfiguration?: (config: {
    skipPermissionRequests: boolean;
    authorizationLevel?: 'always' | 'whenInUse' | 'auto';
  }) => void;
  requestAuthorization: (
    success?: () => void,
    error?: (err: unknown) => void,
  ) => void;
  getCurrentPosition: (
    success: (position: { coords: { latitude: number; longitude: number } }) => void,
    error?: (err: unknown) => void,
    options?: {
      enableHighAccuracy?: boolean;
      timeout?: number;
      maximumAge?: number;
    },
  ) => void;
}

/**
 * Masjid al-Haram, Makkah coordinates and IANA timezone used as fallback when
 * GPS permission is denied, unavailable, or before the native binary is rebuilt.
 */
export const MAKKAH_COORDS: GeoCoords = {
  latitude: 21.4225,
  longitude: 39.8262,
};

export const MAKKAH_TIMEZONE = 'Asia/Riyadh';

/**
 * Reads the device's current IANA timezone (e.g. "Asia/Kolkata", "Europe/London")
 * via Intl. Falls back to MAKKAH_TIMEZONE if unavailable.
 */
export const getDeviceTimeZone = (): string => {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved && typeof resolved === 'string') {
      return resolved;
    }
  } catch {
    // Ignore Intl errors on older JS runtimes
  }
  return MAKKAH_TIMEZONE;
};

/**
 * Returns true if coordinates moved more than ~1.1 km (0.01 deg), avoiding
 * unnecessary prayer-time recalculations or UI flicker for tiny GPS drift.
 */
export const hasCoordsChangedSignificantly = (
  a: GeoCoords,
  b: GeoCoords,
): boolean => {
  return (
    Math.abs(a.latitude - b.latitude) > 0.01 ||
    Math.abs(a.longitude - b.longitude) > 0.01
  );
};

/**
 * Reads previously cached GPS coordinates & timezone from persistent storage.
 */
export const getCachedLocation = async (): Promise<{
  coords: GeoCoords;
  timeZone: string;
} | null> => {
  try {
    const [latStr, lngStr, tz] = await Promise.all([
      getString(STORAGE_KEYS.LAST_LATITUDE),
      getString(STORAGE_KEYS.LAST_LONGITUDE),
      getString(STORAGE_KEYS.LAST_TIMEZONE),
    ]);
    if (!latStr || !lngStr) {
      return null;
    }
    const latitude = parseFloat(latStr);
    const longitude = parseFloat(lngStr);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }
    return {
      coords: { latitude, longitude },
      timeZone: tz || getDeviceTimeZone(),
    };
  } catch {
    return null;
  }
};

const saveCachedLocation = (coords: GeoCoords, timeZone: string): void => {
  setString(STORAGE_KEYS.LAST_LATITUDE, String(coords.latitude));
  setString(STORAGE_KEYS.LAST_LONGITUDE, String(coords.longitude));
  setString(STORAGE_KEYS.LAST_TIMEZONE, timeZone);
};

/**
 * Lazily resolves `@react-native-community/geolocation` so module evaluation
 * never crashes with `TurboModuleRegistry.getEnforcing('RNCGeolocation')` if
 * the native binary hasn't been rebuilt yet.
 */
const getGeolocationModule = (): GeolocationLike | null => {
  try {
    const isLinked =
      Platform.OS === 'web' ||
      Boolean(TurboModuleRegistry.get('RNCGeolocation')) ||
      Boolean(NativeModules.RNCGeolocation);
    if (!isLinked) {
      return null;
    }
    const mod = require('@react-native-community/geolocation');
    return (mod?.default ?? mod) as GeolocationLike;
  } catch {
    return null;
  }
};

export const openLocationSettings = async (): Promise<void> => {
  try {
    await Linking.openSettings();
  } catch {
    // Ignore if settings cannot be opened in test/simulator environments
  }
};

export const requestLocationPermission =
  async (): Promise<LocationPermissionStatus> => {
    if (Platform.OS === 'android') {
      try {
        const finePerm = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
        const coarsePerm = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;

        const [hasFine, hasCoarse] = await Promise.all([
          PermissionsAndroid.check(finePerm),
          PermissionsAndroid.check(coarsePerm),
        ]);

        if (hasFine || hasCoarse) {
          return 'granted';
        }

        const results = await PermissionsAndroid.requestMultiple([
          finePerm,
          coarsePerm,
        ]);
        const fineResult = results[finePerm];
        const coarseResult = results[coarsePerm];

        if (
          fineResult === PermissionsAndroid.RESULTS.GRANTED ||
          coarseResult === PermissionsAndroid.RESULTS.GRANTED
        ) {
          return 'granted';
        }

        if (
          fineResult === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN &&
          coarseResult === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          return 'blocked';
        }

        return 'denied';
      } catch {
        return 'unavailable';
      }
    }

    const geolocation = getGeolocationModule();
    if (!geolocation) {
      return 'unavailable';
    }

    return new Promise(resolve => {
      try {
        geolocation.setRNConfiguration?.({
          skipPermissionRequests: false,
          authorizationLevel: 'whenInUse',
        });
        geolocation.requestAuthorization(
          () => resolve('granted'),
          () => resolve('denied'),
        );
      } catch {
        resolve('unavailable');
      }
    });
  };

const getPosition = (
  geolocation: GeolocationLike,
  options: { enableHighAccuracy: boolean; timeout: number; maximumAge: number },
): Promise<GeoCoords> => {
  return new Promise((resolve, reject) => {
    geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      error => reject(error),
      options,
    );
  });
};

/**
 * Resolves location fast:
 * 1) Checks Android/iOS location permission.
 * 2) Tries fast network/cached GPS fix first (~50–200ms, max 3s timeout) so the
 *    UI never stalls 7–8s waiting for a cold satellite lock.
 * 3) Falls back to high-accuracy GPS, then persisted cache, then Makkah.
 */
export const getCurrentLocationOrFallback = async (): Promise<LocationResult> => {
  const deviceTimeZone = getDeviceTimeZone();
  const cached = await getCachedLocation();
  const geolocation = getGeolocationModule();

  if (!geolocation) {
    return {
      coords: cached?.coords ?? MAKKAH_COORDS,
      timeZone: cached?.timeZone ?? deviceTimeZone,
      source: cached ? 'cache' : 'makkah_fallback',
      permissionStatus: 'unavailable',
    };
  }

  const permissionStatus = await requestLocationPermission();
  if (permissionStatus !== 'granted') {
    return {
      coords: cached?.coords ?? MAKKAH_COORDS,
      timeZone: cached?.timeZone ?? MAKKAH_TIMEZONE,
      source: cached ? 'cache' : 'makkah_fallback',
      permissionStatus,
    };
  }

  // Fast coarse/cached OS fix (typically returns in <200ms)
  try {
    const coords = await getPosition(geolocation, {
      enableHighAccuracy: false,
      timeout: 3500,
      maximumAge: 10 * 60 * 1000,
    });
    saveCachedLocation(coords, deviceTimeZone);
    return {
      coords,
      timeZone: deviceTimeZone,
      source: 'gps',
      permissionStatus: 'granted',
    };
  } catch {
    // Fallback to high-accuracy fix if coarse/cache wasn't ready
    try {
      const coords = await getPosition(geolocation, {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60 * 1000,
      });
      saveCachedLocation(coords, deviceTimeZone);
      return {
        coords,
        timeZone: deviceTimeZone,
        source: 'gps',
        permissionStatus: 'granted',
      };
    } catch {
      return {
        coords: cached?.coords ?? MAKKAH_COORDS,
        timeZone: cached?.timeZone ?? deviceTimeZone,
        source: cached ? 'cache' : 'makkah_fallback',
        permissionStatus: 'granted',
      };
    }
  }
};

export const formatCoords = (coords: GeoCoords): string => {
  const latDir = coords.latitude >= 0 ? 'N' : 'S';
  const lonDir = coords.longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(coords.latitude).toFixed(2)}°${latDir}, ${Math.abs(
    coords.longitude,
  ).toFixed(2)}°${lonDir}`;
};
