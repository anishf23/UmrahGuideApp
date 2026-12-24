import { Platform, TextStyle } from 'react-native';
import { RFValue } from '../utils/responsive';

/**
 * Registered custom font families (filename === PostScript name so the same
 * string resolves identically on both Android and iOS).
 *
 * Linked in:
 * - Android: android/app/src/main/assets/fonts/
 * - iOS:     ios/UmrahGuide/Fonts/ + Info.plist (UIAppFonts) + Xcode Resources
 */
export const FONTS = {
  /** Serif display font uploaded by the user (CrimsonPro-ExtraLight.ttf). */
  display: 'CrimsonPro-ExtraLight',
  /** Lato Regular font (Lato-Regular.ttf). */
  latoRegular: 'Lato-Regular',
  /** Lato Medium font (Lato-Medium.ttf). */
  latoMedium: 'Lato-Medium',
  /** Lato Semibold font (Lato-Semibold.ttf). */
  latoSemibold: 'Lato-Semibold',
  /** Lato Bold font (Lato-Bold.ttf). */
  latoBold: 'Lato-Bold',
  /** Default readable body font. */
  body: 'Lato-Regular',
  /** Readable font for Arabic / Urdu / Persian scripts. */
  arabic: Platform.select({
    ios: 'Geeza Pro',
    android: 'sans-serif',
    default: 'System',
  }),
} as const;

export type FontFamilyKey = keyof typeof FONTS;

/**
 * Dynamic responsive font scale using RFValue.
 */
export const FONT_SIZES = {
  xs: RFValue(10),
  sm: RFValue(12),
  md: RFValue(14),
  base: RFValue(15),
  lg: RFValue(17),
  xl: RFValue(20),
  '2xl': RFValue(24),
  '3xl': RFValue(28),
  '4xl': RFValue(34),
} as const;

export type FontSizeKey = keyof typeof FONT_SIZES;

/**
 * Pre-composed typography variants.
 * Avoid setting `fontWeight` on custom TTF families on Android so the OS
 * does not fall back to the default system font.
 */
export const TYPOGRAPHY: Record<
  'displayTitle' | 'heading' | 'cardTitle' | 'body' | 'caption' | 'arabicBadge' | 'arabicTitle',
  TextStyle
> = {
  displayTitle: {
    fontFamily: FONTS.display,
    fontSize: RFValue(34),
    lineHeight: RFValue(40),
    letterSpacing: 0.4,
  },
  heading: {
    fontFamily: FONTS.display,
    fontSize: RFValue(26),
    lineHeight: RFValue(32),
  },
  cardTitle: {
    fontFamily: FONTS.latoBold,
    fontSize: RFValue(16),
    lineHeight: RFValue(22),
  },
  body: {
    fontFamily: FONTS.body,
    fontSize: RFValue(14),
    lineHeight: RFValue(20),
  },
  caption: {
    fontFamily: FONTS.body,
    fontSize: RFValue(12.5),
    lineHeight: RFValue(18),
  },
  arabicBadge: {
    fontFamily: FONTS.arabic,
    fontSize: RFValue(18),
    lineHeight: RFValue(30),
  },
  arabicTitle: {
    fontFamily: FONTS.arabic,
    fontSize: RFValue(22),
    lineHeight: RFValue(34),
  },
};
