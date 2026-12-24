import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText } from '../../components';
import { SHADOWS } from '../../constants/layout';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  formatHistoryDate,
  formatShortDuration,
  UmrahHistoryRecord,
  useUmrah,
} from '../../context/UmrahContext';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface HistoryScreenProps {
  onSelectRecord: (record: UmrahHistoryRecord) => void;
}

/**
 * History screen faithfully matching "7. Umrah History":
 * - "History" heading & "Your completed Umrahs" subtitle
 * - Numbered emerald circle badge cards ("Umrah 2", "Umrah 1", ...)
 * - Date + total duration + "Tawaf sets X · Saʿi sets Y"
 * - Tap any card to open its full Umrah Report & PDF screen
 */
export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  onSelectRecord,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t, isRTL } = useLanguage();
  const { history } = useUmrah();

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
          style={styles.title}
        >
          {t('history.title')}
        </AppText>
        <AppText
          font="latoRegular"
          size={12.5}
          color={colors.textSecondary}
        >
          {t('history.subtitle')}
        </AppText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {history.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              SHADOWS.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <AppText
              font="latoBold"
              size={14.5}
              color={colors.textPrimary}
              style={styles.emptyTitle}
            >
              {t('history.emptyTitle')}
            </AppText>
            <AppText
              font="latoRegular"
              size={12.5}
              color={colors.textSecondary}
              align="center"
              style={styles.note}
            >
              {t('history.emptyNote')}
            </AppText>
          </View>
        ) : (
          history.map((item, index) => {
            const umrahNumber = history.length - index;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectRecord(item)}
                style={({ pressed }) => [
                  styles.card,
                  SHADOWS.card,
                  isRTL ? styles.rowReverse : styles.row,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
                accessibilityRole="button"
              >
                <View
                  style={[
                    styles.numberCircle,
                    {
                      backgroundColor: isDark
                        ? colors.primary
                        : colors.primaryDark,
                    },
                  ]}
                >
                  <AppText
                    font="latoBold"
                    size={14}
                    color={colors.textOnPrimary}
                  >
                    {umrahNumber}
                  </AppText>
                </View>

                <View
                  style={[
                    styles.info,
                    isRTL ? styles.alignEnd : styles.alignStart,
                  ]}
                >
                  <AppText
                    font="latoBold"
                    size={15}
                    color={colors.textPrimary}
                    style={styles.cardTitle}
                  >
                    {item.hajiName
                      ? `${t('history.umrahLabel', { n: umrahNumber })} · ${
                          item.hajiName
                        }`
                      : t('history.umrahLabel', { n: umrahNumber })}
                  </AppText>
                  <AppText
                    font="latoRegular"
                    size={12}
                    color={colors.textSecondary}
                    style={styles.cardDate}
                  >
                    {`${formatHistoryDate(item.endedAt)} · ${formatShortDuration(
                      item.durationSec,
                    )}`}
                  </AppText>
                  <AppText
                    font="latoSemibold"
                    size={11.5}
                    color={colors.primary}
                  >
                    {t('history.setsSummary', {
                      tawaf: item.tawafSets,
                      sai: item.saiSets,
                    })}
                  </AppText>
                </View>

                <AppIcon
                  name={isRTL ? 'chevronLeft' : 'chevronRight'}
                  color={colors.textSecondary}
                  size={wp(4.4)}
                />
              </Pressable>
            );
          })
        )}
      </ScrollView>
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
  content: {
    paddingHorizontal: wp(4.5),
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
  title: {
    lineHeight: RFValue(34),
    marginBottom: hp(0.25),
  },
  emptyCard: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(5),
    paddingVertical: hp(4.5),
    alignItems: 'center',
  },
  emptyTitle: {
    marginBottom: hp(0.7),
  },
  card: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.9),
    marginBottom: hp(1.4),
    alignItems: 'center',
    gap: wp(3.6),
  },
  numberCircle: {
    width: wp(11.2),
    height: wp(11.2),
    borderRadius: wp(5.6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  cardTitle: {
    lineHeight: RFValue(20),
    marginBottom: hp(0.2),
  },
  cardDate: {
    lineHeight: RFValue(17),
    marginBottom: hp(0.2),
  },
  note: {
    lineHeight: RFValue(18),
  },
});
