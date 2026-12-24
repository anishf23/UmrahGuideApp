import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';
import { FONTS, FontFamilyKey, TYPOGRAPHY } from '../constants/fonts';
import { useTheme } from '../context/ThemeContext';
import { RFValue } from '../utils/responsive';

export type TextVariant = keyof typeof TYPOGRAPHY;

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  font?: FontFamilyKey;
  size?: number;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

/**
 * Shared Text component applying:
 * - Dynamic responsive font sizes (RFValue)
 * - Linked custom font families (Android & iOS)
 * - Light & dark theme colors
 */
export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  font,
  size,
  color,
  align,
  style,
  children,
  ...rest
}) => {
  const { colors } = useTheme();
  const baseStyle = TYPOGRAPHY[variant];

  const resolvedColor =
    color ?? (variant === 'caption' ? colors.textSecondary : colors.textPrimary);

  const dynamicStyle: TextStyle = {
    ...baseStyle,
    color: resolvedColor,
    ...(font ? { fontFamily: FONTS[font] } : null),
    ...(size !== undefined ? { fontSize: RFValue(size) } : null),
    ...(align ? { textAlign: align } : null),
  };

  return (
    <Text style={[dynamicStyle, style]} {...rest}>
      {children}
    </Text>
  );
};
