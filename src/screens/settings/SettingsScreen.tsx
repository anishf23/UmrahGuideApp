import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { ThemeMode } from '../../theme';
import { hp, RFValue, wp } from '../../utils/responsive';

interface SettingsScreenProps {
  onPreviewSplash?: () => void;
  onReplayOnboarding?: () => void;
}

type LegalModalType = 'privacy' | 'terms' | null;

const THEME_MODES: ReadonlyArray<{
  key: ThemeMode;
  labelKey: 'common.lightMode' | 'common.darkMode' | 'common.systemMode';
}> = [
  { key: 'light', labelKey: 'common.lightMode' },
  { key: 'dark', labelKey: 'common.darkMode' },
  { key: 'system', labelKey: 'common.systemMode' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = () => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, mode, setMode } = useTheme();
  const { language, languages, isRTL, setLanguage, t } = useLanguage();
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  const handleShareApp = async () => {
    try {
      await Share.share({
        title: t('common.appName'),
        message: t('settings.shareMessage'),
      });
    } catch {
      // Ignore share cancellation/error
    }
  };

  const handleRateApp = () => {
    Alert.alert(t('settings.rateTitle'), t('settings.rateMessage'));
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <StatusBar barStyle={colors.statusBarStyle} />

      {/* Fixed Header */}
      <View
        style={[
          styles.fixedHeader,
          isRTL ? styles.alignEnd : styles.alignStart,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Support & Legal Sections */}
        <View
          style={[
            styles.menuCard,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Pressable
            onPress={handleShareApp}
            style={({ pressed }) => [
              styles.menuRow,
              isRTL ? styles.rowReverse : styles.row,
              {
                borderBottomColor: colors.border,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
            accessibilityRole="button"
          >
            <AppText font="latoSemibold" size={14} color={colors.textPrimary}>
              {t('settings.shareApp')}
            </AppText>
            <AppIcon
              name={isRTL ? 'chevronLeft' : 'chevronRight'}
              color={colors.textSecondary}
              size={wp(4.2)}
            />
          </Pressable>

          <Pressable
            onPress={handleRateApp}
            style={({ pressed }) => [
              styles.menuRow,
              isRTL ? styles.rowReverse : styles.row,
              {
                borderBottomColor: colors.border,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
            accessibilityRole="button"
          >
            <AppText font="latoSemibold" size={14} color={colors.textPrimary}>
              {t('settings.rateApp')}
            </AppText>
            <AppIcon
              name={isRTL ? 'chevronLeft' : 'chevronRight'}
              color={colors.textSecondary}
              size={wp(4.2)}
            />
          </Pressable>

          <Pressable
            onPress={() => setLegalModal('privacy')}
            style={({ pressed }) => [
              styles.menuRow,
              isRTL ? styles.rowReverse : styles.row,
              {
                borderBottomColor: colors.border,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
            accessibilityRole="button"
          >
            <AppText font="latoSemibold" size={14} color={colors.textPrimary}>
              {t('settings.privacyPolicy')}
            </AppText>
            <AppIcon
              name={isRTL ? 'chevronLeft' : 'chevronRight'}
              color={colors.textSecondary}
              size={wp(4.2)}
            />
          </Pressable>

          <Pressable
            onPress={() => setLegalModal('terms')}
            style={({ pressed }) => [
              styles.menuRowLast,
              isRTL ? styles.rowReverse : styles.row,
              {
                opacity: pressed ? 0.72 : 1,
              },
            ]}
            accessibilityRole="button"
          >
            <AppText font="latoSemibold" size={14} color={colors.textPrimary}>
              {t('settings.termsConditions')}
            </AppText>
            <AppIcon
              name={isRTL ? 'chevronLeft' : 'chevronRight'}
              color={colors.textSecondary}
              size={wp(4.2)}
            />
          </Pressable>
        </View>

        {/* Appearance Card (Light / Dark / System) */}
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
              styles.cardHeader,
              isRTL ? styles.alignEnd : styles.alignStart,
            ]}
          >
            <AppText
              font="latoBold"
              size={14.5}
              color={colors.textPrimary}
            >
              {t('settings.appearance')}
            </AppText>
          </View>

          <View
            style={[
              styles.segment,
              {
                backgroundColor: colors.backgroundSubtle,
                borderColor: colors.border,
              },
            ]}
          >
            {THEME_MODES.map(item => {
              const active = mode === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setMode(item.key)}
                  style={[
                    styles.segmentBtn,
                    active
                      ? {
                          backgroundColor: isDark
                            ? colors.primary
                            : colors.primaryDark,
                        }
                      : null,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <AppText
                    font={active ? 'latoBold' : 'latoMedium'}
                    size={12.5}
                    color={active ? colors.textOnPrimary : colors.textSecondary}
                  >
                    {t(item.labelKey)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Language Card (All 10 Languages) */}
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

      {/* In-app Privacy Policy / Terms & Conditions Modal */}
      <Modal
        visible={legalModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setLegalModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setLegalModal(null)}
          />
          <View
            style={[
              styles.modalCard,
              SHADOWS.soft,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <AppText
              font="display"
              size={24}
              color={colors.primary}
              style={styles.modalTitle}
            >
              {legalModal === 'privacy'
                ? t('settings.privacyPolicy')
                : t('settings.termsConditions')}
            </AppText>

            <ScrollView style={styles.modalBodyScroll}>
              <AppText
                font="latoRegular"
                size={13}
                color={colors.textSecondary}
                style={styles.modalBodyText}
              >
                {legalModal === 'privacy'
                  ? 'Umrah Guide stores your ritual progress, Tawaf & Saʿi counts, completed history, language preference, theme choice, and uploaded step photos strictly on your device.\n\nLocation permission is used only on-device to calculate local prayer times and live countdowns. Camera and gallery permissions are used only when you choose to attach a photo to a step.\n\nWe do not collect, sell, or transmit your personal data to external servers.'
                  : 'Umrah Guide is provided as a spiritual companion and reference guide. Prayer times are approximate (calculated via Umm al-Qura method); please verify against the Masjid al-Haram or local mosque timetable.\n\nAll Arabic supplications and translations should be reviewed with a qualified scholar for religious guidance. By using this app, you agree to use the content for personal, non-commercial purposes.'}
              </AppText>
            </ScrollView>

            <Pressable
              onPress={() => setLegalModal(null)}
              style={({ pressed }) => [
                styles.modalCloseBtn,
                {
                  backgroundColor: isDark ? colors.primary : colors.primaryDark,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <AppText font="latoBold" size={13.5} color={colors.textOnPrimary}>
                {t('common.close')}
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fixedHeader: {
    paddingHorizontal: wp(4.5),
    paddingTop: hp(1.6),
    paddingBottom: hp(1.4),
    borderBottomWidth: 1,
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
  cardHeader: {
    marginBottom: hp(1.2),
  },
  segment: {
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    height: hp(4.8),
    minHeight: 38,
    borderRadius: RADIUS.pill,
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
  menuCard: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    marginBottom: hp(1.6),
  },
  menuRow: {
    paddingVertical: hp(1.85),
    borderBottomWidth: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuRowLast: {
    paddingVertical: hp(1.85),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(5.5),
  },
  modalCard: {
    width: '100%',
    maxHeight: hp(68),
    borderRadius: wp(5),
    borderWidth: 1,
    paddingHorizontal: wp(5),
    paddingVertical: hp(2.6),
  },
  modalTitle: {
    lineHeight: RFValue(30),
    marginBottom: hp(1.2),
  },
  modalBodyScroll: {
    marginBottom: hp(2),
  },
  modalBodyText: {
    lineHeight: RFValue(20),
  },
  modalCloseBtn: {
    height: hp(5.2),
    minHeight: 42,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
