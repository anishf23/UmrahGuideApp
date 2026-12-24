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

interface SettingsScreenProps {
  onPreviewSplash: () => void;
  onReplayOnboarding: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onPreviewSplash,
  onReplayOnboarding,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme } = useTheme();
  const { language, languages, isRTL, setLanguage, t } = useLanguage();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <StatusBar barStyle={colors.statusBarStyle} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View
          style={[
            styles.pageHeader,
            isRTL ? styles.alignEnd : styles.alignStart,
          ]}
        >
          <AppText
            variant="heading"
            font="display"
            size={28}
            color={colors.primary}
            style={styles.pageTitle}
          >
            {t('settings.title')}
          </AppText>
        </View>

        {/* Appearance / Theme Toggle Card */}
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
          <View
            style={[
              styles.settingRow,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <AppText
              font="latoBold"
              size={14.5}
              color={colors.textPrimary}
            >
              {t('settings.appearance')}
            </AppText>
            <Pressable
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.themePill,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText font="latoBold" size={12.5} color={colors.primary}>
                {isDark
                  ? `☀ ${t('common.lightMode')}`
                  : `☾ ${t('common.darkMode')}`}
              </AppText>
            </Pressable>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border },
            ]}
          />

          <View
            style={[
              styles.quickButtonsRow,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <Pressable
              onPress={onPreviewSplash}
              style={[
                styles.actionPill,
                {
                  backgroundColor: colors.backgroundSubtle,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppText font="latoSemibold" size={12} color={colors.primary}>
                {t('language.replaySplash')}
              </AppText>
            </Pressable>

            <Pressable
              onPress={onReplayOnboarding}
              style={[
                styles.actionPill,
                {
                  backgroundColor: colors.backgroundSubtle,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppText font="latoSemibold" size={12} color={colors.primary}>
                {t('settings.replayOnboarding')}
              </AppText>
            </Pressable>
          </View>
        </View>

        {/* Language Card (All 10 Languages from Screenshot 3) */}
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
          <View
            style={[
              styles.langHeader,
              isRTL ? styles.alignEnd : styles.alignStart,
            ]}
          >
            <AppText
              variant="heading"
              font="display"
              color={colors.primary}
              size={24}
              style={styles.langTitle}
            >
              {t('language.title')}
            </AppText>
            <AppText
              variant="body"
              color={colors.textSecondary}
              size={13}
            >
              {t('language.subtitle')}
            </AppText>
          </View>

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
                    size={item.isRTL ? 17 : 14.5}
                    color={colors.textPrimary}
                    align={item.isRTL ? 'right' : 'left'}
                    style={styles.nativeName}
                    numberOfLines={1}
                  >
                    {item.nativeName}
                  </AppText>
                  <AppText
                    variant="caption"
                    size={12}
                    color={colors.textSecondary}
                    align={item.isRTL ? 'right' : 'left'}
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
  scrollContent: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1.6),
    paddingBottom: hp(3),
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
  pageHeader: {
    marginBottom: hp(1.8),
  },
  pageTitle: {
    lineHeight: RFValue(34),
  },
  cardContainer: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
    marginBottom: hp(1.6),
  },
  settingRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themePill: {
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(0.8),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  divider: {
    height: 1,
    marginVertical: hp(1.6),
  },
  quickButtonsRow: {
    gap: wp(2.5),
  },
  actionPill: {
    flex: 1,
    paddingVertical: hp(1.05),
    paddingHorizontal: wp(2.5),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langHeader: {
    marginBottom: hp(1.8),
  },
  langTitle: {
    lineHeight: RFValue(30),
    marginBottom: hp(0.3),
  },
  grid: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  languageCard: {
    width: '48.3%',
    minHeight: hp(9.2),
    borderRadius: RADIUS.md,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.4),
    marginBottom: hp(1.3),
    justifyContent: 'center',
  },
  nativeName: {
    lineHeight: RFValue(23),
    marginBottom: hp(0.25),
  },
});
