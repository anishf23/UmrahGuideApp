export type ThemeMode = 'light' | 'dark' | 'system';

export interface ColorPalette {
  /** Main screen background. */
  background: string;
  /** Subtle tinted header/footer band background. */
  backgroundSubtle: string;
  /** Card / sheet / badge surface. */
  surface: string;
  /** Active/selected card surface tint. */
  surfaceSelected: string;
  /** Main brand emerald color. */
  primary: string;
  /** Deeper brand emerald color. */
  primaryDark: string;
  /** Soft translucent primary tint. */
  primarySoft: string;
  /** Primary heading / body text. */
  textPrimary: string;
  /** Secondary muted description text. */
  textSecondary: string;
  /** Text displayed on top of solid primary buttons. */
  textOnPrimary: string;
  /** Standard subtle hairline border. */
  border: string;
  /** Border for selected/focused cards. */
  borderActive: string;
  /** Warm gold pill fill (Splash Arabic badge). */
  goldBadgeBackground: string;
  /** Warm gold pill border. */
  goldBadgeBorder: string;
  /** Text inside gold pill. */
  goldBadgeText: string;
  /** Top Bismillah pill fill. */
  bismillahBackground: string;
  /** Top Bismillah pill border. */
  bismillahBorder: string;
  /** Top Bismillah text. */
  bismillahText: string;
  /** Progress bar unfilled track. */
  progressTrack: string;
  /** Progress bar filled indicator. */
  progressFill: string;
  /** StatusBar style token. */
  statusBarStyle: 'light-content' | 'dark-content';
}

export interface AppTheme {
  isDark: boolean;
  name: 'light' | 'dark';
  colors: ColorPalette;
}
