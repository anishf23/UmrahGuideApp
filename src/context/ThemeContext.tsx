import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { AppTheme, darkTheme, lightTheme, ThemeMode } from '../theme';
import { getString, setString, STORAGE_KEYS } from '../utils/storage';

interface ThemeContextValue {
  theme: AppTheme;
  colors: AppTheme['colors'];
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const VALID_MODES: readonly ThemeMode[] = ['light', 'dark', 'system'];

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  initialMode?: ThemeMode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialMode = 'system',
}) => {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(initialMode);

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      const saved = await getString(STORAGE_KEYS.THEME_MODE);
      if (mounted && saved && VALID_MODES.includes(saved as ThemeMode)) {
        setModeState(saved as ThemeMode);
      }
    };
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    setString(STORAGE_KEYS.THEME_MODE, nextMode);
  }, []);

  const isDark =
    mode === 'system' ? systemColorScheme === 'dark' : mode === 'dark';

  const theme = useMemo<AppTheme>(
    () => (isDark ? darkTheme : lightTheme),
    [isDark],
  );

  const toggleTheme = useCallback(() => {
    setMode(isDark ? 'light' : 'dark');
  }, [isDark, setMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      colors: theme.colors,
      isDark,
      mode,
      setMode,
      toggleTheme,
    }),
    [theme, isDark, mode, setMode, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
