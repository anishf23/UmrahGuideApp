import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface LanguageScreenProps {
  /** Optional handler to replay the splash screen preview. */
  onPreviewSplash?: () => void;
}

/**
 * Language selection screen matching the 3rd screenshot design:
 * - 2-column grid with all 10 localized languages
 * - Emerald active border on the selected language card
 * - Integrated Light/Dark theme toggle & instant RTL/LTR text alignment
 */
export const LanguageScreen: React.FC<LanguageScreenProps> = ({
  onPreviewSplash,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme } = useTheme();
  const { language, languages, isRTL, setLanguage, t } = useLanguage();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, hp(1.5)),
        },
      ]}
    >
      <StatusBar barStyle={colors.statusBarStyle} />

      {/* Top utility bar (Theme toggle + Splash preview) */}
      <View
        style={[
          styles.topBar,
          isRTL ? styles.rowReverse : styles.row,
        ]}
      >
        {onPreviewSplash ? (
          <Pressable
            onPress={onPreviewSplash}
            style={({ pressed }) => [
              styles.pillAction,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <AppText
              font="latoBold"
              size={12}
              color={colors.primary}
            >
              {t('language.replaySplash')}
            </AppText>
          </Pressable>
        ) : (
          <View />
        )}

        <Pressable
          onPress={toggleTheme}
          style={({ pressed }) => [
            styles.pillAction,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('common.theme')}
        >
          <AppText
            font="latoBold"
            size={12}
            color={colors.textPrimary}
          >
            {isDark ? `☀ ${t('common.lightMode')}` : `☾ ${t('common.darkMode')}`}
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.cardContainer,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              isRTL ? styles.alignEnd : styles.alignStart,
            ]}
          >
            <AppText
              variant="heading"
              font="display"
              color={colors.primary}
              size={28}
              style={styles.title}
            >
              {t('language.title')}
            </AppText>
            <AppText
              variant="body"
              color={colors.textSecondary}
              size={14}
              style={styles.subtitle}
            >
              {t('language.subtitle')}
            </AppText>
          </View>

          {/* 2-column Language grid */}
          <View
            style={[
              styles.grid,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            {languages.map(item => {
              const isSelected = item.code === language;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => setLanguage(item.code)}
                  style={({ pressed }) => [
                    styles.languageCard,
                    {
                      backgroundColor: isSelected
                        ? colors.surfaceSelected
                        : colors.surface,
                      borderColor: isSelected
                        ? colors.borderActive
                        : colors.border,
                      borderWidth: isSelected ? 2 : 1,
                      opacity: pressed ? 0.85 : 1,
                      alignItems: item.isRTL ? 'flex-end' : 'flex-start',
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <AppText
                    font={item.isRTL ? 'arabic' : 'latoBold'}
                    size={item.isRTL ? 18 : 15}
                    color={colors.textPrimary}
                    align={item.isRTL ? 'right' : 'left'}
                    style={styles.nativeName}
                    numberOfLines={1}
                  >
                    {item.nativeName}
                  </AppText>
                  <AppText
                    variant="caption"
                    size={12.5}
                    color={colors.textSecondary}
                    align={item.isRTL ? 'right' : 'left'}
                    style={styles.englishName}
                    numberOfLines={1}
                  >
                    {item.englishName}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(1.2),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  alignStart: {
    alignItems: 'flex-start',
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  pillAction: {
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(0.9),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(3.5),
    paddingBottom: hp(3),
  },
  cardContainer: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(2.6),
  },
  header: {
    marginBottom: hp(2.2),
    paddingHorizontal: wp(1),
  },
  title: {
    lineHeight: RFValue(34),
    marginBottom: hp(0.5),
  },
  subtitle: {
    lineHeight: RFValue(20),
  },
  grid: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  languageCard: {
    width: '48.3%',
    minHeight: hp(9.8),
    borderRadius: RADIUS.md,
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(1.6),
    marginBottom: hp(1.5),
    justifyContent: 'center',
  },
  nativeName: {
    lineHeight: RFValue(24),
    marginBottom: hp(0.3),
  },
  englishName: {
    lineHeight: RFValue(18),
  },
});
