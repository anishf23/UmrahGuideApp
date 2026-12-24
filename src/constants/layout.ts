import { Platform } from 'react-native';
import { hp, wp } from '../utils/responsive';

export const SPACING = {
  xs: wp(1),
  sm: wp(2),
  md: wp(3.5),
  base: wp(4.5),
  lg: wp(6),
  xl: wp(8),
  sectionV: hp(2.5),
} as const;

export const RADIUS = {
  xs: wp(1.5),
  sm: wp(2.5),
  md: wp(3.5),
  lg: wp(5),
  pill: 999,
} as const;

export const SHADOWS = {
  soft: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#063D2A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
} as const;
