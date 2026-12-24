import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { COUNTER_DUAS } from '../../constants/umrahData';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  formatClockHHMM,
  formatDuration,
  RitualMode,
  useUmrah,
} from '../../context/UmrahContext';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface CounterScreenProps {
  initialMode?: RitualMode;
  onReturnToStep?: (stepId: number) => void;
}

/**
 * Tawaf & Saʿi Counter screen matching the 5th screenshot design:
 * - "Counter" header + "One set is 7 rounds"
 * - Tawaf | Saʿi segmented toggle
 * - Main card: Set X, yellow completed sets pill, gold ring readout, 7 dots,
 *   round instruction text, "+ Add one", "Undo", "Reset set"
 * - "Completed sets" table (Set | Start | End | Time)
 * - Authentic Tawaf & Saʿi dua cards from COUNTER_DUAS with Show meaning toggle
 */
export const CounterScreen: React.FC<CounterScreenProps> = ({
  initialMode = 'tawaf',
  onReturnToStep,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const { tawaf, sai, addRound, undoRound, resetSet } = useUmrah();

  const [mode, setMode] = useState<RitualMode>(initialMode);
  const [visibleMeanings, setVisibleMeanings] = useState<Record<string, boolean>>({});
  const [completedModalMode, setCompletedModalMode] =
    useState<RitualMode | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const ritual = mode === 'tawaf' ? tawaf : sai;
  const duas = mode === 'tawaf' ? COUNTER_DUAS.tawaf : COUNTER_DUAS.sai;
  const completedCount = ritual.completedSets.length;
  const nextRoundNumber = Math.min(7, ritual.currentRound + 1);

  const handleAddRound = () => {
    const isCompletingSet = ritual.currentRound === 6;
    addRound(mode);
    if (isCompletingSet) {
      setCompletedModalMode(mode);
    }
  };

  const handleBackToTracker = () => {
    const finishedMode = completedModalMode ?? mode;
    setCompletedModalMode(null);
    onReturnToStep?.(finishedMode === 'tawaf' ? 4 : 7);
  };

  const instructionText =
    mode === 'tawaf'
      ? t('counter.tawafInstruction', { round: nextRoundNumber })
      : nextRoundNumber % 2 === 1
      ? t('counter.saiSafaToMarwa', { round: nextRoundNumber })
      : t('counter.saiMarwaToSafa', { round: nextRoundNumber });

  const ringBorderColor = isDark ? colors.goldBadgeBackground : '#B8A04A';

  const toggleMeaning = (id: string) => {
    setVisibleMeanings(prev => ({ ...prev, [id]: !prev[id] }));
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
          {t('counter.title')}
        </AppText>
        <AppText
          font="latoRegular"
          size={12.5}
          color={colors.textSecondary}
        >
          {t('counter.oneSetRounds')}
        </AppText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Segmented Toggle */}
        <View
          style={[
            styles.segment,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          {(['tawaf', 'sai'] as const).map(item => {
            const active = mode === item;
            return (
              <Pressable
                key={item}
                onPress={() => setMode(item)}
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
              >
                <AppText
                  font="latoBold"
                  size={13.5}
                  color={active ? colors.textOnPrimary : colors.textPrimary}
                >
                  {item === 'tawaf' ? t('counter.tawaf') : t('counter.sai')}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {/* Main Counter Card */}
        <View
          style={[
            styles.counterCard,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.setHeaderRow}>
            <AppText font="latoBold" size={15} color={colors.textPrimary}>
              {t('counter.setLabel', { n: ritual.currentSet })}
            </AppText>

            {completedCount > 0 ? (
              <View
                style={[
                  styles.completedPill,
                  { backgroundColor: colors.goldBadgeBackground },
                ]}
              >
                <AppText
                  font="latoBold"
                  size={10.5}
                  color={colors.goldBadgeText}
                >
                  {completedCount === 1
                    ? t('counter.oneSetCompleted')
                    : t('counter.manySetsCompleted', { count: completedCount })}
                </AppText>
              </View>
            ) : null}
          </View>

          {/* Gold-bordered Circular Counter */}
          <Pressable
            onPress={handleAddRound}
            style={({ pressed }) => [
              styles.goldRing,
              {
                borderColor: ringBorderColor,
                backgroundColor: colors.surface,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Add one round"
          >
            <AppText
              font="display"
              size={48}
              color={colors.primary}
              style={styles.bigCount}
            >
              {ritual.currentRound}
            </AppText>
            <AppText
              font="latoRegular"
              size={13}
              color={colors.textSecondary}
            >
              {t('counter.roundsOf7')}
            </AppText>
          </Pressable>

          {/* 7 Round Dots */}
          <View style={styles.dotsRow}>
            {[1, 2, 3, 4, 5, 6, 7].map(dot => {
              const filled = dot <= ritual.currentRound;
              return (
                <View
                  key={dot}
                  style={[
                    styles.roundDot,
                    {
                      backgroundColor: filled
                        ? isDark
                          ? colors.primary
                          : colors.primaryDark
                        : colors.progressTrack,
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Round Instruction */}
          <AppText
            font="latoRegular"
            size={12.5}
            color={colors.textPrimary}
            align="center"
            style={styles.instruction}
          >
            {instructionText}
          </AppText>

          {/* 3 Action Buttons */}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={handleAddRound}
              style={({ pressed }) => [
                styles.addBtn,
                {
                  backgroundColor: isDark ? colors.primary : colors.primaryDark,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <AppText
                font="latoBold"
                size={13}
                color={colors.textOnPrimary}
              >
                {`+  ${t('counter.addOne')}`}
              </AppText>
            </Pressable>

            <Pressable
              onPress={() => undoRound(mode)}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <AppText
                font="latoBold"
                size={12.5}
                color={colors.textPrimary}
              >
                {`↩  ${t('counter.undo')}`}
              </AppText>
            </Pressable>

            <Pressable
              onPress={() => resetSet(mode)}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <AppText
                font="latoSemibold"
                size={12.5}
                color={colors.textPrimary}
              >
                {t('counter.resetSet')}
              </AppText>
            </Pressable>
          </View>
        </View>

        {/* Completed Sets Table */}
        <AppText
          font="display"
          size={21}
          color={colors.primary}
          style={styles.sectionTitle}
        >
          {t('counter.completedSets')}
        </AppText>

        <View
          style={[
            styles.tableCard,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.tableHeader,
              { borderBottomColor: colors.border },
            ]}
          >
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colSet}
            >
              Set
            </AppText>
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colTime}
            >
              {t('common.start')}
            </AppText>
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colTime}
            >
              {t('common.end')}
            </AppText>
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colDur}
            >
              {t('common.time')}
            </AppText>
          </View>

          {ritual.completedSets.length === 0 ? (
            <AppText
              font="latoRegular"
              size={12}
              color={colors.textSecondary}
              align="center"
              style={styles.emptyTableText}
            >
              {t('counter.emptySets')}
            </AppText>
          ) : (
            ritual.completedSets.map(set => (
              <View key={set.id} style={styles.tableRow}>
                <AppText
                  font="latoMedium"
                  size={12.5}
                  color={colors.textPrimary}
                  style={styles.colSet}
                >
                  {`Set ${set.setNumber}`}
                </AppText>
                <AppText
                  font="latoRegular"
                  size={12.5}
                  color={colors.textPrimary}
                  style={styles.colTime}
                >
                  {formatClockHHMM(set.startedAt)}
                </AppText>
                <AppText
                  font="latoRegular"
                  size={12.5}
                  color={colors.textPrimary}
                  style={styles.colTime}
                >
                  {formatClockHHMM(set.endedAt)}
                </AppText>
                <AppText
                  font="latoBold"
                  size={12.5}
                  color={colors.primary}
                  style={styles.colDur}
                >
                  {formatDuration(set.durationSec)}
                </AppText>
              </View>
            ))
          )}
        </View>

        {/* Duas Cards for Tawaf / Saʿi */}
        {duas.map(dua => {
          const showMeaning = Boolean(visibleMeanings[dua.id]);
          return (
            <View
              key={dua.id}
              style={[
                styles.duaCard,
                SHADOWS.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.duaTopRow}>
                <View style={styles.duaTitleWrap}>
                  <AppText
                    font="latoBold"
                    size={13.5}
                    color={colors.textPrimary}
                    style={styles.duaTitle}
                  >
                    {dua.title}
                  </AppText>
                  <AppText
                    font="latoRegular"
                    size={11.5}
                    color={colors.textSecondary}
                    style={styles.duaWhen}
                  >
                    {dua.when}
                  </AppText>
                </View>

                <View
                  style={[
                    styles.repeatBadge,
                    { backgroundColor: colors.backgroundSubtle },
                  ]}
                >
                  <AppText
                    font="latoSemibold"
                    size={10}
                    color={colors.primary}
                  >
                    {dua.repeat}
                  </AppText>
                </View>
              </View>

              <AppText
                variant="arabicTitle"
                size={21}
                color={colors.textPrimary}
                align="right"
                style={styles.duaArabic}
              >
                {dua.arabic}
              </AppText>

              <AppText
                font="latoRegular"
                size={12}
                color={colors.textSecondary}
                style={styles.duaTranslit}
              >
                {dua.transliteration}
              </AppText>

              {showMeaning ? (
                <View
                  style={[
                    styles.meaningBox,
                    {
                      backgroundColor: colors.backgroundSubtle,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <AppText
                    font="latoRegular"
                    size={12.5}
                    color={colors.textPrimary}
                    style={styles.meaningText}
                  >
                    {dua.meaning}
                  </AppText>
                </View>
              ) : null}

              <Pressable
                onPress={() => toggleMeaning(dua.id)}
                style={[
                  styles.meaningPill,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                <AppText
                  font="latoSemibold"
                  size={11.5}
                  color={colors.primary}
                >
                  {showMeaning
                    ? t('stepDetail.hideMeaning')
                    : t('stepDetail.showMeaning')}
                </AppText>
              </Pressable>
            </View>
          );
        })}

        <AppText
          font="latoRegular"
          size={11.5}
          color={colors.textSecondary}
          style={styles.noteFooter}
        >
          {COUNTER_DUAS.note}
        </AppText>
      </ScrollView>

      {/* Custom 7-Round Completion Popup (must choose one of the two actions) */}
      <Modal
        visible={completedModalMode !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalBackdrop}>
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
            <View
              style={[
                styles.modalIconCircle,
                {
                  backgroundColor: colors.goldBadgeBackground,
                  borderColor: colors.goldBadgeBorder,
                },
              ]}
            >
              <AppIcon
                name="checkCircle"
                color={colors.goldBadgeText}
                size={wp(8.6)}
              />
            </View>

            <AppText
              font="display"
              size={28}
              color={colors.primary}
              align="center"
              style={styles.modalTitle}
            >
              {completedModalMode === 'sai'
                ? t('counter.saiCompletedTitle')
                : t('counter.tawafCompletedTitle')}
            </AppText>

            <AppText
              font="latoRegular"
              size={13.5}
              color={colors.textSecondary}
              align="center"
              style={styles.modalMessage}
            >
              {onReturnToStep
                ? completedModalMode === 'sai'
                  ? t('counter.saiCompletedStepMsg')
                  : t('counter.tawafCompletedStepMsg')
                : completedModalMode === 'sai'
                ? t('counter.saiCompletedTabMsg')
                : t('counter.tawafCompletedTabMsg')}
            </AppText>

            {onReturnToStep ? (
              <Pressable
                onPress={handleBackToTracker}
                style={({ pressed }) => [
                  styles.modalPrimaryBtn,
                  {
                    backgroundColor: isDark
                      ? colors.primary
                      : colors.primaryDark,
                    opacity: pressed ? 0.88 : 1,
                  },
                ]}
              >
                <AppText
                  font="latoBold"
                  size={14}
                  color={colors.textOnPrimary}
                >
                  {t('counter.backToTracker')}
                </AppText>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => setCompletedModalMode(null)}
              style={({ pressed }) => [
                onReturnToStep
                  ? styles.modalSecondaryBtn
                  : styles.modalPrimaryBtn,
                onReturnToStep
                  ? {
                      borderColor: colors.border,
                      opacity: pressed ? 0.8 : 1,
                    }
                  : {
                      backgroundColor: isDark
                        ? colors.primary
                        : colors.primaryDark,
                      opacity: pressed ? 0.88 : 1,
                    },
              ]}
            >
              <AppText
                font={onReturnToStep ? 'latoSemibold' : 'latoBold'}
                size={onReturnToStep ? 13 : 14}
                color={
                  onReturnToStep ? colors.textPrimary : colors.textOnPrimary
                }
              >
                {t('counter.startNextSet')}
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
    paddingHorizontal: wp(4),
    paddingTop: hp(1.5),
    paddingBottom: hp(1.4),
    borderBottomWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1.6),
    paddingBottom: hp(3.5),
  },
  title: {
    lineHeight: RFValue(34),
    marginBottom: hp(0.2),
  },
  segment: {
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    padding: 4,
    marginBottom: hp(2),
  },
  segmentBtn: {
    flex: 1,
    height: hp(5.2),
    minHeight: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterCard: {
    borderRadius: wp(4.5),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(2.2),
    marginBottom: hp(2.4),
    alignItems: 'center',
  },
  setHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(2),
  },
  completedPill: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: RADIUS.pill,
  },
  goldRing: {
    width: wp(46),
    height: wp(46),
    borderRadius: wp(23),
    borderWidth: 4.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(2.2),
  },
  bigCount: {
    lineHeight: RFValue(54),
  },
  dotsRow: {
    flexDirection: 'row',
    gap: wp(2.2),
    marginBottom: hp(1.8),
  },
  roundDot: {
    width: wp(2.8),
    height: wp(2.8),
    borderRadius: wp(1.4),
  },
  instruction: {
    lineHeight: RFValue(18),
    paddingHorizontal: wp(4),
    marginBottom: hp(2.2),
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: wp(2.4),
    flexWrap: 'wrap',
  },
  addBtn: {
    paddingHorizontal: wp(5.2),
    height: hp(5),
    minHeight: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    paddingHorizontal: wp(4.2),
    height: hp(5),
    minHeight: 40,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    lineHeight: RFValue(27),
    marginBottom: hp(1.1),
  },
  tableCard: {
    borderRadius: wp(4),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.4),
    marginBottom: hp(2),
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: hp(0.9),
    borderBottomWidth: 1,
    marginBottom: hp(0.9),
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: hp(0.65),
  },
  colSet: {
    flex: 1.2,
  },
  colTime: {
    flex: 1,
  },
  colDur: {
    flex: 1,
    textAlign: 'right',
  },
  emptyTableText: {
    paddingVertical: hp(1.4),
  },
  duaCard: {
    borderRadius: wp(4),
    borderWidth: 1,
    padding: wp(4),
    marginBottom: hp(1.6),
  },
  duaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: wp(2),
    marginBottom: hp(1),
  },
  duaTitleWrap: {
    flex: 1,
  },
  duaTitle: {
    marginBottom: hp(0.2),
  },
  duaWhen: {
    lineHeight: RFValue(16),
  },
  repeatBadge: {
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.35),
    borderRadius: RADIUS.pill,
    maxWidth: wp(32),
  },
  duaArabic: {
    lineHeight: RFValue(36),
    marginBottom: hp(1),
  },
  duaTranslit: {
    fontStyle: 'italic',
    lineHeight: RFValue(18),
    marginBottom: hp(1.2),
  },
  meaningBox: {
    borderRadius: wp(2.8),
    borderWidth: 1,
    padding: wp(3),
    marginBottom: hp(1.2),
  },
  meaningText: {
    lineHeight: RFValue(18),
  },
  meaningPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: wp(3.6),
    paddingVertical: hp(0.65),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  noteFooter: {
    lineHeight: RFValue(17),
    paddingHorizontal: wp(1),
    marginTop: hp(0.4),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  modalCard: {
    width: '100%',
    borderRadius: wp(5.5),
    borderWidth: 1,
    paddingHorizontal: wp(5.5),
    paddingVertical: hp(3.2),
    alignItems: 'center',
  },
  modalIconCircle: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(8),
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.8),
  },
  modalCheck: {
    lineHeight: RFValue(30),
    includeFontPadding: false,
  },
  modalTitle: {
    lineHeight: RFValue(33),
    marginBottom: hp(1),
  },
  modalMessage: {
    lineHeight: RFValue(20),
    marginBottom: hp(2.6),
  },
  modalPrimaryBtn: {
    width: '100%',
    height: hp(5.6),
    minHeight: 46,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.2),
  },
  modalSecondaryBtn: {
    width: '100%',
    height: hp(5.2),
    minHeight: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
