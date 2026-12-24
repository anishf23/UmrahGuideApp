import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { UMRAH_STEP_DETAILS } from '../../constants/umrahData';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  formatClockHHMM,
  formatDuration,
  useUmrah,
} from '../../context/UmrahContext';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface GuideScreenProps {
  onOpenStep: (stepId: number) => void;
  onOpenReport: () => void;
}

/**
 * Guide tab faithfully matching "3. Umrah Guide (9 Steps)":
 * - Header with "Umrah guide", instruction subtitle & "Report" pill button
 * - Progress summary card ("X of 9 complete", percentage, progress bar)
 * - 9 interactive step cards (Done check, Active border + yellow badge, Not started)
 * - "Reset tracker" action at bottom
 */
export const GuideScreen: React.FC<GuideScreenProps> = ({
  onOpenStep,
  onOpenReport,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { isRTL } = useLanguage();
  const {
    steps,
    completedCount,
    progressPercent,
    resetTracker,
  } = useUmrah();

  const handleReset = () => {
    Alert.alert(
      'Reset tracker?',
      'This will clear progress for all 9 steps and active counter sets. Completed Umrah history will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetTracker,
        },
      ],
    );
  };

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
        contentContainerStyle={styles.content}
      >
        {/* Header Row */}
        <View
          style={[
            styles.headerRow,
            isRTL ? styles.rowReverse : styles.row,
          ]}
        >
          <View style={isRTL ? styles.alignEnd : styles.alignStart}>
            <AppText
              variant="heading"
              font="display"
              size={28}
              color={colors.primary}
              style={styles.title}
            >
              Umrah guide
            </AppText>
            <AppText
              font="latoRegular"
              size={12.5}
              color={colors.textSecondary}
              style={styles.subtitle}
            >
              Tap a step for duas and instructions
            </AppText>
          </View>

          <Pressable
            onPress={onOpenReport}
            style={({ pressed }) => [
              styles.reportPill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <AppText font="latoBold" size={12.5} color={colors.primary}>
              Report
            </AppText>
          </Pressable>
        </View>

        {/* Progress Card */}
        <View
          style={[
            styles.progressCard,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.progressTopRow,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <AppText
              font="latoBold"
              size={14}
              color={colors.textPrimary}
            >
              {`${completedCount} of ${UMRAH_STEP_DETAILS.length} complete`}
            </AppText>
            <AppText font="latoBold" size={13} color={colors.primary}>
              {`${progressPercent}%`}
            </AppText>
          </View>

          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.progressTrack },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: isDark ? colors.primary : colors.primaryDark,
                },
              ]}
            />
          </View>
        </View>

        {/* 9 Step Rows */}
        {UMRAH_STEP_DETAILS.map(step => {
          const progress = steps[step.id];
          const isDone = progress?.status === 'completed';
          const isActive = progress?.status === 'in_progress';
          const durationSec =
            progress?.startedAt && progress?.endedAt
              ? Math.floor((progress.endedAt - progress.startedAt) / 1000)
              : 0;

          let statusLabel = 'Not started';
          if (isDone) {
            statusLabel = `Done · ${formatDuration(durationSec)}`;
          } else if (isActive && progress?.startedAt) {
            statusLabel = `In progress · started ${formatClockHHMM(
              progress.startedAt,
            )}`;
          }

          return (
            <Pressable
              key={step.id}
              onPress={() => onOpenStep(step.id)}
              style={({ pressed }) => [
                styles.stepCard,
                SHADOWS.card,
                isRTL ? styles.rowReverse : styles.row,
                {
                  backgroundColor: colors.surface,
                  borderColor: isActive ? colors.primary : colors.border,
                  borderWidth: isActive ? 2 : 1,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {/* Status Circle */}
              <View
                style={[
                  styles.statusCircle,
                  isDone
                    ? { backgroundColor: colors.primarySoft }
                    : isActive
                    ? {
                        backgroundColor: isDark
                          ? colors.primary
                          : colors.primaryDark,
                      }
                    : { backgroundColor: colors.backgroundSubtle },
                ]}
              >
                {isDone ? (
                  <AppText
                    font="latoBold"
                    size={15}
                    color={colors.primary}
                  >
                    ✓
                  </AppText>
                ) : (
                  <AppText
                    font="latoBold"
                    size={13.5}
                    color={
                      isActive ? colors.textOnPrimary : colors.textSecondary
                    }
                  >
                    {step.id}
                  </AppText>
                )}
              </View>

              {/* Step Content */}
              <View
                style={[
                  styles.stepBody,
                  isRTL ? styles.alignEnd : styles.alignStart,
                ]}
              >
                <View
                  style={[
                    styles.titleRow,
                    isRTL ? styles.rowReverse : styles.row,
                  ]}
                >
                  <AppText
                    font="latoBold"
                    size={14.5}
                    color={isActive ? colors.primary : colors.textPrimary}
                    numberOfLines={1}
                    style={styles.stepTitle}
                  >
                    {`${step.id}. ${step.name}`}
                  </AppText>
                  {isActive ? (
                    <View
                      style={[
                        styles.activeBadge,
                        { backgroundColor: colors.goldBadgeBackground },
                      ]}
                    >
                      <AppText
                        font="latoBold"
                        size={10}
                        color={colors.goldBadgeText}
                      >
                        Active
                      </AppText>
                    </View>
                  ) : null}
                </View>

                <AppText
                  font={isDone || isActive ? 'latoMedium' : 'latoRegular'}
                  size={12}
                  color={
                    isDone || isActive ? colors.primary : colors.textSecondary
                  }
                  style={styles.stepStatus}
                >
                  {statusLabel}
                </AppText>
              </View>

              <AppIcon
                name={isRTL ? 'chevronLeft' : 'chevronRight'}
                color={isActive ? colors.primary : colors.textSecondary}
                size={wp(4.2)}
              />
            </Pressable>
          );
        })}

        {/* Reset Tracker Button */}
        <Pressable
          onPress={handleReset}
          style={({ pressed }) => [
            styles.resetButton,
            pressed ? styles.pressed : null,
          ]}
        >
          <AppText font="latoBold" size={13} color="#C81E1E">
            Reset tracker
          </AppText>
        </Pressable>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1.5),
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
  pressed: {
    opacity: 0.72,
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.8),
  },
  title: {
    lineHeight: RFValue(33),
    marginBottom: hp(0.25),
  },
  subtitle: {
    lineHeight: RFValue(17),
  },
  reportPill: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(0.85),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  progressCard: {
    borderRadius: wp(3.8),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
    marginBottom: hp(1.8),
  },
  progressTopRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.1),
  },
  progressTrack: {
    height: Math.max(6, hp(0.85)),
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  stepCard: {
    borderRadius: wp(3.8),
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.55),
    marginBottom: hp(1.2),
    alignItems: 'center',
    gap: wp(3.2),
  },
  statusCircle: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBody: {
    flex: 1,
  },
  titleRow: {
    alignItems: 'center',
    gap: wp(2),
    marginBottom: hp(0.25),
  },
  stepTitle: {
    lineHeight: RFValue(19),
    flexShrink: 1,
  },
  activeBadge: {
    paddingHorizontal: wp(2.2),
    paddingVertical: hp(0.22),
    borderRadius: RADIUS.pill,
  },
  stepStatus: {
    lineHeight: RFValue(16),
  },
  resetButton: {
    alignSelf: 'center',
    marginTop: hp(1.8),
    paddingVertical: hp(1),
    paddingHorizontal: wp(5),
  },
});
