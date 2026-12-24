import { darkColors, lightColors } from './colors';
import { AppTheme } from './types';

export const lightTheme: AppTheme = {
  isDark: false,
  name: 'light',
  colors: lightColors,
};

export const darkTheme: AppTheme = {
  isDark: true,
  name: 'dark',
  colors: darkColors,
};
