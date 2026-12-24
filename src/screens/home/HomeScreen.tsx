import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText, CircularProgress, TabKey } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { UMRAH_STEP_DETAILS, UmrahStepDetail } from '../../constants/umrahData';
import { MAKKAH_HERO_IMAGE } from '../../constants/umrahSteps';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { formatClockHHMM, RitualMode, useUmrah } from '../../context/UmrahContext';
import {
  GeoCoords,
  getCurrentLocationOrFallback,
  getDeviceTimeZone,
  hasCoordsChangedSignificantly,
  LocationPermissionStatus,
  LocationResult,
  MAKKAH_COORDS,
  MAKKAH_TIMEZONE,
  openLocationSettings,
} from '../../utils/location';
import { getPrayerSummary } from '../../utils/prayerTimes';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface HomeScreenProps {
  initialLocation?: LocationResult | null;
  onLocationUpdated?: (location: LocationResult) => void;
  onNavigateTab: (tab: TabKey) => void;
  onOpenStep: (stepId: number) => void;
  onOpenCounter: (mode: RitualMode) => void;
  onOpenDuas: () => void;
}

/**
 * Home screen faithfully matching "2. Home — Makkah Prayer & Tracker":
 * - Dynamic Makkah date, greeting, and gold Arabic Umrah emblem
 * - Makkah Prayer Times hero card with Umm al-Qura baseline schedule
 * - Umrah Tracker card with circular 4/9 ring & Resume Umrah CTA
 * - Quick action cards (Umrah guide & live Counter)
 * - Umrah history navigation row
 * - Horizontal 9-step photo strip with full-screen preview modal
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({
  initialLocation,
  onLocationUpdated,
  onNavigateTab,
  onOpenStep,
  onOpenCounter,
  onOpenDuas,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t, isRTL } = useLanguage();
  const {
    steps,
    completedCount,
    hasStarted,
    isUmrahComplete,
    activeStepId,
    activeStep,
    tawaf,
    sai,
    history,
    startUmrah,
  } = useUmrah();

  const [previewStep, setPreviewStep] = useState<UmrahStepDetail | null>(null);
  const [coords, setCoords] = useState<GeoCoords>(
    () => initialLocation?.coords ?? MAKKAH_COORDS,
  );
  const [timeZone, setTimeZone] = useState<string>(
    () => initialLocation?.timeZone ?? getDeviceTimeZone(),
  );
  const [isLocationReady, setIsLocationReady] = useState<boolean>(
    () => Boolean(initialLocation),
  );
  const [useMakkahMode, setUseMakkahMode] = useState<boolean>(false);
  const [permissionStatus, setPermissionStatus] =
    useState<LocationPermissionStatus>(
      () => initialLocation?.permissionStatus ?? 'denied',
    );
  const [now, setNow] = useState<Date>(() => new Date());

  const loadLocation = useCallback(async () => {
    const result = await getCurrentLocationOrFallback();
    setPermissionStatus(result.permissionStatus);
    setCoords(prev =>
      hasCoordsChangedSignificantly(prev, result.coords) ? result.coords : prev,
    );
    setTimeZone(prev => (prev !== result.timeZone ? result.timeZone : prev));
    setIsLocationReady(true);
    onLocationUpdated?.(result);
  }, [onLocationUpdated]);

  useEffect(() => {
    if (!initialLocation) {
      loadLocation();
    }
    // Re-check location permission & timezone when returning from Settings
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        loadLocation();
      }
    });
    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadLocation]);

  // Real-time 1-second clock & countdown ticker
  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  const activeCoords = useMakkahMode ? MAKKAH_COORDS : coords;
  const activeTimeZone = useMakkahMode ? MAKKAH_TIMEZONE : timeZone;

  const prayerSummary = useMemo(
    () => getPrayerSummary(activeCoords, now, activeTimeZone),
    [activeCoords, activeTimeZone, now],
  );

  const handleLocationPress = useCallback(() => {
    if (permissionStatus === 'blocked') {
      openLocationSettings();
      return;
    }
    if (useMakkahMode) {
      setUseMakkahMode(false);
      loadLocation();
      return;
    }
    if (prayerSummary.isTimeZoneMismatch) {
      setUseMakkahMode(true);
      return;
    }
    loadLocation();
  }, [loadLocation, permissionStatus, prayerSummary.isTimeZoneMismatch, useMakkahMode]);

  const locationEyebrow = useMakkahMode
    ? t('home.nextPrayerMakkah')
    : permissionStatus === 'blocked'
    ? t('home.enableLocation')
    : `${t('home.nextPrayerLabel')} · ${prayerSummary.timeZone}`;
  const activeStepObj =
    UMRAH_STEP_DETAILS.find(item => item.id === activeStepId) ??
    UMRAH_STEP_DETAILS[0];
  const handleTrackerCTA = () => {
    if (!hasStarted || isUmrahComplete) {
      const firstId = startUmrah();
      onOpenStep(firstId);
      return;
    }
    if (activeStepId === 4 && tawaf.currentRound > 0) {
      onOpenCounter('tawaf');
      return;
    }
    if (activeStepId === 7 && sai.currentRound > 0) {
      onOpenCounter('sai');
      return;
    }
    onOpenStep(activeStepId);
  };

  const heroOverlayColor = isDark
    ? 'rgba(5, 42, 31, 0.88)'
    : 'rgba(6, 78, 59, 0.84)';
  const prayerChipBg = 'rgba(255, 255, 255, 0.14)';
  const prayerChipBorder = 'rgba(255, 255, 255, 0.22)';
  const goldIconBg = isDark ? 'rgba(234, 208, 99, 0.22)' : '#FDF1A9';
  const neutralIconBg = isDark ? colors.backgroundSubtle : '#EAF3EE';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
        },
      ]}
    >
      <StatusBar barStyle={colors.statusBarStyle} />

      {/* Fixed Header Greeting Row */}
      <View
        style={[
          styles.fixedHeader,
          isRTL ? styles.rowReverse : styles.row,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={isRTL ? styles.alignEnd : styles.alignStart}>
          <AppText
            font="latoRegular"
            size={12}
            color={colors.textSecondary}
            style={styles.dateText}
          >
            {prayerSummary.dateLabel}
          </AppText>
          <AppText
            variant="heading"
            font="display"
            size={28}
            color={colors.primary}
            style={styles.greetingText}
          >
            {t('home.greeting')}
          </AppText>
        </View>

        <View
          style={[
            styles.emblemCircle,
            {
              backgroundColor: colors.goldBadgeBackground,
              borderColor: colors.goldBadgeBorder,
            },
          ]}
        >
          <AppText
            variant="arabicBadge"
            size={15}
            color={colors.goldBadgeText}
            style={styles.emblemText}
          >
            {t('home.arabicBadge')}
          </AppText>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Makkah Prayer Times Hero Card */}
        <ImageBackground
          source={MAKKAH_HERO_IMAGE}
          style={[styles.heroCard, SHADOWS.soft]}
          imageStyle={styles.heroCardImage}
          resizeMode="cover"
        >
          <View style={[styles.heroOverlay, { backgroundColor: heroOverlayColor }]}>
            <View
              style={[
                styles.heroTopRow,
                isRTL ? styles.rowReverse : styles.row,
              ]}
            >
              <Pressable
                onPress={handleLocationPress}
                hitSlop={8}
                style={styles.heroEyebrowWrap}
              >
                <AppText
                  font="latoSemibold"
                  size={10}
                  color="rgba(255, 255, 255, 0.88)"
                  numberOfLines={1}
                  style={styles.heroEyebrow}
                >
                  {locationEyebrow}
                </AppText>
              </Pressable>
              <View
                style={[
                  styles.countdownPill,
                  { backgroundColor: colors.goldBadgeBackground },
                ]}
              >
                <AppText
                  font="latoBold"
                  size={10.5}
                  color={colors.goldBadgeText}
                  style={styles.countdownText}
                >
                  {isLocationReady ? prayerSummary.countdownLabel : '--:--'}
                </AppText>
              </View>
            </View>

            <View
              style={[
                styles.nextPrayerRow,
                isRTL ? styles.rowReverse : styles.row,
              ]}
            >
              <View style={[styles.nextPrayerLeft, isRTL ? styles.rowReverse : styles.row]}>
                <AppText
                  font="display"
                  size={27}
                  color="#FFFFFF"
                  style={styles.nextPrayerName}
                >
                  {isLocationReady ? prayerSummary.nextPrayer.label : '...'}
                </AppText>
                <AppText
                  font="latoRegular"
                  size={16}
                  color="rgba(255, 255, 255, 0.92)"
                  style={styles.nextPrayerTime}
                >
                  {isLocationReady ? prayerSummary.nextPrayer.fullTime : '--:--'}
                </AppText>
              </View>
              <AppText
                font="latoMedium"
                size={11}
                color="rgba(255, 255, 255, 0.82)"
                style={styles.liveClockText}
              >
                {prayerSummary.timeZoneLabel}
              </AppText>
            </View>

            {/* 5 Prayer Times Strip */}
            <View
              style={[
                styles.prayerStrip,
                isRTL ? styles.rowReverse : styles.row,
              ]}
            >
              {prayerSummary.prayers.map(prayer => {
                const isActive = isLocationReady && prayer.isNext;
                return (
                  <View
                    key={prayer.key}
                    style={[
                      styles.prayerChip,
                      isActive
                        ? styles.prayerChipActive
                        : {
                            backgroundColor: prayerChipBg,
                            borderColor: prayerChipBorder,
                          },
                    ]}
                  >
                    <AppText
                      font={isActive ? 'latoBold' : 'latoMedium'}
                      size={10}
                      color={
                        isActive
                          ? '#065F46'
                          : 'rgba(255, 255, 255, 0.88)'
                      }
                      numberOfLines={1}
                      style={styles.prayerChipLabel}
                    >
                      {prayer.label}
                    </AppText>
                    <AppText
                      font={isActive ? 'latoBold' : 'latoRegular'}
                      size={10.5}
                      color={isActive ? '#044734' : '#FFFFFF'}
                      numberOfLines={1}
                      style={styles.prayerChipTime}
                    >
                      {isLocationReady ? prayer.shortTime : '--:--'}
                    </AppText>
                    <AppText
                      font={isActive ? 'latoSemibold' : 'latoRegular'}
                      size={8.5}
                      color={
                        isActive
                          ? '#065F46'
                          : 'rgba(255, 255, 255, 0.72)'
                      }
                      numberOfLines={1}
                      style={styles.prayerChipMeridiem}
                    >
                      {isLocationReady ? prayer.meridiem : ' '}
                    </AppText>
                  </View>
                );
              })}
            </View>
          </View>
        </ImageBackground>

        {/* Umrah Tracker Card */}
        <View
          style={[
            styles.card,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.trackerTopRow,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <CircularProgress
              size={wp(19)}
              strokeWidth={5}
              current={completedCount}
              total={UMRAH_STEP_DETAILS.length}
              activeColor={colors.primary}
              trackColor={colors.progressTrack}
              innerBackgroundColor={colors.surface}
              textColor={colors.primary}
              mutedTextColor={colors.textSecondary}
            />

            <View
              style={[
                styles.trackerInfo,
                isRTL ? styles.trackerInfoRTL : styles.trackerInfoLTR,
                isRTL ? styles.alignEnd : styles.alignStart,
              ]}
            >
              <AppText
                font="display"
                size={21}
                color={colors.primary}
                style={styles.trackerTitle}
              >
                {t('home.trackerTitle')}
              </AppText>
              {isUmrahComplete ? (
                <>
                  <AppText
                    font="latoMedium"
                    size={12}
                    color={colors.primary}
                    style={styles.trackerLabel}
                  >
                    {t('home.umrahCompleteBanner')}
                  </AppText>
                  <AppText
                    font="latoBold"
                    size={15}
                    color={colors.textPrimary}
                    style={styles.trackerStepName}
                  >
                    {t('home.readyNextJourney')}
                  </AppText>
                </>
              ) : hasStarted ? (
                <>
                  <AppText
                    font="latoRegular"
                    size={11.5}
                    color={colors.textSecondary}
                    style={styles.trackerLabel}
                  >
                    {t('home.currentStepLabel')}
                  </AppText>
                  <AppText
                    font="latoBold"
                    size={14}
                    color={colors.textPrimary}
                    style={styles.trackerStepName}
                  >
                    {`${activeStepObj.id}. ${activeStepObj.name}`}
                  </AppText>
                  <AppText
                    font="latoMedium"
                    size={11}
                    color={colors.primary}
                    style={styles.trackerMeta}
                  >
                    {activeStep.startedAt
                      ? t('home.inProgressAt', {
                          time: formatClockHHMM(activeStep.startedAt),
                        })
                      : t('home.readyToContinue')}
                  </AppText>
                </>
              ) : (
                <>
                  <AppText
                    font="latoRegular"
                    size={12}
                    color={colors.textSecondary}
                    style={styles.trackerLabel}
                  >
                    {t('home.notStartedTitle')}
                  </AppText>
                  <AppText
                    font="latoBold"
                    size={15}
                    color={colors.textPrimary}
                    style={styles.trackerStepName}
                  >
                    {t('home.beginWithIhram')}
                  </AppText>
                </>
              )}
            </View>
          </View>

          <Pressable
            onPress={handleTrackerCTA}
            style={({ pressed }) => [
              styles.resumeButton,
              {
                backgroundColor: isDark ? colors.primary : colors.primaryDark,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
            accessibilityRole="button"
          >
            <AppText
              font="latoBold"
              size={14.5}
              color={colors.textOnPrimary}
              style={styles.resumeText}
            >
              {isUmrahComplete
                ? t('home.startNewUmrah')
                : hasStarted
                ? isRTL
                  ? `←  ${t('home.resumeUmrah')}`
                  : `${t('home.resumeUmrah')}  →`
                : t('home.startUmrah')}
            </AppText>
          </Pressable>
        </View>

        {/* 2-Column Quick Actions */}
        <View
          style={[
            styles.quickGrid,
            isRTL ? styles.rowReverse : styles.row,
          ]}
        >
          <Pressable
            onPress={() => onNavigateTab('guide')}
            style={({ pressed }) => [
              styles.quickCard,
              SHADOWS.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.84 : 1,
                alignItems: isRTL ? 'flex-end' : 'flex-start',
              },
            ]}
            accessibilityRole="button"
          >
            <View
              style={[
                styles.quickIconBox,
                { backgroundColor: goldIconBg },
              ]}
            >
              <AppIcon
                name="book"
                color={isDark ? colors.goldBadgeBackground : '#065F46'}
                size={wp(5.2)}
              />
            </View>
            <AppText
              font="latoBold"
              size={14}
              color={colors.textPrimary}
              style={styles.quickTitle}
            >
              {t('home.guideCardTitle')}
            </AppText>
            <AppText
              font="latoRegular"
              size={11.5}
              color={colors.textSecondary}
              style={styles.quickSub}
            >
              {t('home.guideCardSubtitle')}
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => onNavigateTab('counter')}
            style={({ pressed }) => [
              styles.quickCard,
              SHADOWS.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.84 : 1,
                alignItems: isRTL ? 'flex-end' : 'flex-start',
              },
            ]}
            accessibilityRole="button"
          >
            <View
              style={[
                styles.quickIconBox,
                { backgroundColor: goldIconBg },
              ]}
            >
              <AppIcon
                name="repeat"
                color={isDark ? colors.goldBadgeBackground : '#065F46'}
                size={wp(5.2)}
              />
            </View>
            <AppText
              font="latoBold"
              size={14}
              color={colors.textPrimary}
              style={styles.quickTitle}
            >
              {t('home.counterCardTitle')}
            </AppText>
            <AppText
              font="latoRegular"
              size={11.5}
              color={colors.textSecondary}
              style={styles.quickSub}
            >
              {`${t('counter.tawaf')} ${tawaf.completedSets.length} · ${t('counter.sai')} ${sai.completedSets.length}`}
            </AppText>
          </Pressable>
        </View>

        {/* Duas Row Card */}
        <Pressable
          onPress={onOpenDuas}
          style={({ pressed }) => [
            styles.historyCard,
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
              styles.historyLeft,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <View
              style={[
                styles.historyIconBox,
                { backgroundColor: goldIconBg },
              ]}
            >
              <AppIcon
                name="book"
                color={isDark ? colors.goldBadgeBackground : '#065F46'}
                size={wp(5.2)}
              />
            </View>
            <View
              style={[
                styles.historyTextGroup,
                isRTL ? styles.alignEnd : styles.alignStart,
              ]}
            >
              <AppText
                font="latoBold"
                size={14}
                color={colors.textPrimary}
                style={styles.historyTitle}
              >
                {t('duas.homeTitle')}
              </AppText>
              <AppText
                font="latoRegular"
                size={11.5}
                color={colors.textSecondary}
                style={styles.historySub}
              >
                {t('duas.homeSubtitle')}
              </AppText>
            </View>
          </View>

          <AppIcon
            name={isRTL ? 'chevronLeft' : 'chevronRight'}
            color={colors.textSecondary}
            size={wp(4.5)}
          />
        </Pressable>

        {/* Umrah History Row Card */}
        <Pressable
          onPress={() => onNavigateTab('history')}
          style={({ pressed }) => [
            styles.historyCard,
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
              styles.historyLeft,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <View
              style={[
                styles.historyIconBox,
                { backgroundColor: neutralIconBg },
              ]}
            >
              <AppIcon name="history" color={colors.primary} size={wp(5.2)} />
            </View>
            <View
              style={[
                styles.historyTextGroup,
                isRTL ? styles.alignEnd : styles.alignStart,
              ]}
            >
              <AppText
                font="latoBold"
                size={14}
                color={colors.textPrimary}
                style={styles.historyTitle}
              >
                {t('home.historyCardTitle')}
              </AppText>
              <AppText
                font="latoRegular"
                size={11.5}
                color={colors.textSecondary}
                style={styles.historySub}
              >
                {history.length === 1
                  ? t('home.oneCompletedPilgrimage')
                  : t('home.manyCompletedPilgrimages', {
                      count: history.length,
                    })}
              </AppText>
            </View>
          </View>

          <AppIcon
            name={isRTL ? 'chevronLeft' : 'chevronRight'}
            color={colors.textSecondary}
            size={wp(4.5)}
          />
        </Pressable>

        {/* Step Photos Horizontal Carousel (All 9 Steps) */}
        <View
          style={[
            styles.card,
            styles.photosCard,
            SHADOWS.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.photosHeader,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <AppText
              font="display"
              size={19}
              color={colors.primary}
              style={styles.photosTitle}
            >
              {t('home.stepPhotosTitle')}
            </AppText>
            <AppText
              font="latoRegular"
              size={11.5}
              color={colors.textSecondary}
              style={styles.photosHint}
            >
              {t('home.tapToPreview')}
            </AppText>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photosScroll}
          >
            {UMRAH_STEP_DETAILS.map(step => {
              const isCurrent =
                hasStarted && !isUmrahComplete && step.id === activeStepId;
              const customUri = steps[step.id]?.customPhotoUri;
              const thumbSource = customUri ? { uri: customUri } : step.image;
              return (
                <Pressable
                  key={step.id}
                  onPress={() => setPreviewStep(step)}
                  style={({ pressed }) => [
                    styles.photoTile,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  <Image
                    source={thumbSource}
                    style={[
                      styles.photoThumb,
                      isCurrent
                        ? {
                            borderColor: colors.primary,
                            borderWidth: 2,
                          }
                        : {
                            borderColor: colors.border,
                            borderWidth: 1,
                          },
                    ]}
                    resizeMode="cover"
                  />
                  <AppText
                    font={isCurrent ? 'latoBold' : 'latoMedium'}
                    size={11}
                    color={isCurrent ? colors.primary : colors.textPrimary}
                    numberOfLines={1}
                    style={styles.photoCaption}
                  >
                    {`${step.id}. ${step.shortName}`}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Disclaimer Footer */}
        <AppText
          font="latoRegular"
          size={11}
          color={colors.textSecondary}
          style={styles.disclaimer}
        >
          {t('home.disclaimer')}
        </AppText>
      </ScrollView>

      {/* Step Photo Preview Modal */}
      <Modal
        visible={previewStep !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewStep(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setPreviewStep(null)}
          />
          {previewStep ? (
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Image
                source={
                  steps[previewStep.id]?.customPhotoUri
                    ? { uri: steps[previewStep.id].customPhotoUri as string }
                    : previewStep.image
                }
                style={styles.modalImage}
                resizeMode="cover"
              />
              <View style={styles.modalBody}>
                <AppText
                  font="display"
                  size={24}
                  color={colors.primary}
                  style={styles.modalTitle}
                >
                  {`${previewStep.id}. ${previewStep.name}`}
                </AppText>
                <AppText
                  font="latoRegular"
                  size={13}
                  color={colors.textSecondary}
                  style={styles.modalDesc}
                >
                  {previewStep.description}
                </AppText>

                <View style={styles.modalActions}>
                  <Pressable
                    onPress={() => {
                      const targetId = previewStep.id;
                      setPreviewStep(null);
                      onOpenStep(targetId);
                    }}
                    style={[
                      styles.modalPrimaryBtn,
                      {
                        backgroundColor: isDark
                          ? colors.primary
                          : colors.primaryDark,
                      },
                    ]}
                  >
                    <AppText
                      font="latoBold"
                      size={13.5}
                      color={colors.textOnPrimary}
                    >
                      {t('home.openStep')}
                    </AppText>
                  </Pressable>
                  <Pressable
                    onPress={() => setPreviewStep(null)}
                    style={[
                      styles.modalSecondaryBtn,
                      { borderColor: colors.border },
                    ]}
                  >
                    <AppText
                      font="latoSemibold"
                      size={13.5}
                      color={colors.textPrimary}
                    >
                      {t('common.close')}
                    </AppText>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : null}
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
    paddingTop: hp(1.4),
    paddingBottom: hp(1.3),
    borderBottomWidth: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1.6),
    paddingBottom: hp(2.8),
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
    opacity: 0.78,
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.8),
  },
  dateText: {
    lineHeight: RFValue(17),
    marginBottom: hp(0.2),
  },
  greetingText: {
    lineHeight: RFValue(33),
  },
  emblemCircle: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemText: {
    lineHeight: RFValue(22),
    includeFontPadding: false,
  },
  heroCard: {
    borderRadius: wp(4.5),
    overflow: 'hidden',
    marginBottom: hp(1.8),
  },
  heroCardImage: {
    borderRadius: wp(4.5),
  },
  heroOverlay: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
  },
  heroTopRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: wp(2),
    marginBottom: hp(0.8),
  },
  heroEyebrowWrap: {
    flex: 1,
  },
  heroEyebrow: {
    letterSpacing: 0.6,
    lineHeight: RFValue(14),
  },
  countdownPill: {
    paddingHorizontal: wp(2.8),
    paddingVertical: hp(0.42),
    borderRadius: RADIUS.pill,
  },
  countdownText: {
    lineHeight: RFValue(14),
    fontVariant: ['tabular-nums'],
  },
  nextPrayerRow: {
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: hp(1.8),
  },
  nextPrayerLeft: {
    alignItems: 'baseline',
    gap: wp(2.2),
  },
  liveClockText: {
    lineHeight: RFValue(16),
    fontVariant: ['tabular-nums'],
  },
  nextPrayerName: {
    lineHeight: RFValue(32),
  },
  nextPrayerTime: {
    lineHeight: RFValue(22),
  },
  prayerStrip: {
    justifyContent: 'space-between',
    gap: wp(1.6),
  },
  prayerChip: {
    flex: 1,
    borderRadius: wp(2.6),
    borderWidth: 1,
    paddingVertical: hp(1),
    paddingHorizontal: wp(1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerChipActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  prayerChipLabel: {
    lineHeight: RFValue(14),
    marginBottom: hp(0.25),
  },
  prayerChipTime: {
    lineHeight: RFValue(14),
    fontVariant: ['tabular-nums'],
  },
  prayerChipMeridiem: {
    lineHeight: RFValue(11),
    marginTop: 1,
  },
  card: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    padding: wp(4),
    marginBottom: hp(1.6),
  },
  trackerTopRow: {
    alignItems: 'center',
    marginBottom: hp(2),
  },
  trackerInfo: {
    flex: 1,
  },
  trackerInfoLTR: {
    marginLeft: wp(4.2),
  },
  trackerInfoRTL: {
    marginRight: wp(4.2),
  },
  trackerTitle: {
    lineHeight: RFValue(26),
    marginBottom: hp(0.45),
  },
  trackerLabel: {
    lineHeight: RFValue(16),
    marginBottom: hp(0.25),
  },
  trackerStepName: {
    lineHeight: RFValue(19),
    marginBottom: hp(0.3),
  },
  trackerMeta: {
    lineHeight: RFValue(15),
  },
  resumeButton: {
    height: hp(5.6),
    minHeight: 44,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeText: {
    lineHeight: RFValue(19),
  },
  quickGrid: {
    justifyContent: 'space-between',
    gap: wp(3),
    marginBottom: hp(1.6),
  },
  quickCard: {
    flex: 1,
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(1.9),
  },
  quickIconBox: {
    width: wp(10.5),
    height: wp(10.5),
    borderRadius: wp(2.8),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.4),
  },
  quickTitle: {
    lineHeight: RFValue(19),
    marginBottom: hp(0.3),
  },
  quickSub: {
    lineHeight: RFValue(16),
  },
  historyCard: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(1.6),
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.6),
  },
  historyLeft: {
    alignItems: 'center',
    gap: wp(3.4),
  },
  historyIconBox: {
    width: wp(10.5),
    height: wp(10.5),
    borderRadius: wp(2.8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyTextGroup: {
    justifyContent: 'center',
  },
  historyTitle: {
    lineHeight: RFValue(19),
    marginBottom: hp(0.25),
  },
  historySub: {
    lineHeight: RFValue(16),
  },
  photosCard: {
    paddingHorizontal: 0,
    paddingBottom: hp(1.8),
  },
  photosHeader: {
    paddingHorizontal: wp(4),
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: hp(1.4),
  },
  photosTitle: {
    lineHeight: RFValue(24),
  },
  photosHint: {
    lineHeight: RFValue(15),
  },
  photosScroll: {
    paddingHorizontal: wp(4),
    gap: wp(2.6),
  },
  photoTile: {
    width: wp(27),
  },
  photoThumb: {
    width: wp(27),
    height: hp(8.6),
    borderRadius: wp(2.8),
    marginBottom: hp(0.6),
  },
  photoCaption: {
    lineHeight: RFValue(15),
  },
  disclaimer: {
    lineHeight: RFValue(16),
    paddingHorizontal: wp(1),
    marginTop: hp(0.4),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(5),
  },
  modalCard: {
    width: '100%',
    borderRadius: wp(5),
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalImage: {
    width: '100%',
    height: hp(28),
  },
  modalBody: {
    padding: wp(4.8),
  },
  modalTitle: {
    lineHeight: RFValue(29),
    marginBottom: hp(0.6),
  },
  modalDesc: {
    lineHeight: RFValue(19),
    marginBottom: hp(2),
  },
  modalActions: {
    flexDirection: 'row',
    gap: wp(2.5),
  },
  modalPrimaryBtn: {
    flex: 1,
    height: hp(5.4),
    minHeight: 42,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryBtn: {
    paddingHorizontal: wp(5),
    height: hp(5.4),
    minHeight: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
