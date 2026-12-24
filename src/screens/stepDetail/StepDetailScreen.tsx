import React, { useEffect, useState } from 'react';
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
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
  RitualMode,
  UmrahHistoryRecord,
  useUmrah,
} from '../../context/UmrahContext';
import {
  pickStepImageFromCamera,
  pickStepImageFromGallery,
} from '../../utils/imagePicker';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface StepDetailScreenProps {
  stepId: number;
  hideViewReport?: boolean;
  onBack: () => void;
  onNavigateStep: (stepId: number) => void;
  onOpenCounter: (mode: RitualMode) => void;
  onViewReport: () => void;
  onUmrahFinished?: (record: UmrahHistoryRecord) => void;
}

/**
 * Full Step Detail screen matching screenshots 2, 3 & 4 (Steps 1–9):
 * - Header with back button, Step X of 9, serif title & "Open counter" on Steps 4/7
 * - Banner image with tap-to-enlarge modal
 * - Live Start / End / Duration timer card + Start / Complete / Finish button
 * - "How to do it" bulleted instructions card
 * - "Duas for this step" cards with Arabic text, transliteration & Show meaning toggle
 * - Previous / Next / View report navigation footer
 */
export const StepDetailScreen: React.FC<StepDetailScreenProps> = ({
  stepId,
  hideViewReport = false,
  onBack,
  onNavigateStep,
  onOpenCounter,
  onViewReport,
  onUmrahFinished,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const { steps, startStep, completeStep, setStepPhoto, finishUmrah } = useUmrah();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [imageOpen, setImageOpen] = useState(false);
  const [uploadSheetOpen, setUploadSheetOpen] = useState(false);
  const [hajiSheetOpen, setHajiSheetOpen] = useState(false);
  const [hajiName, setHajiName] = useState('');
  const [hajiError, setHajiError] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [visibleMeanings, setVisibleMeanings] = useState<Record<number, boolean>>({});

  const step =
    UMRAH_STEP_DETAILS.find(item => item.id === stepId) ?? UMRAH_STEP_DETAILS[0];
  const progress = steps[step.id] ?? {
    status: 'not_started',
    startedAt: null,
    endedAt: null,
  };

  const isStarted = progress.status === 'in_progress';
  const isCompleted = progress.status === 'completed';
  const customPhotoUri = progress.customPhotoUri ?? null;
  const activeImageSource = customPhotoUri
    ? { uri: customPhotoUri }
    : step.image;
  const isFirst = step.id === 1;
  const isLast = step.id === UMRAH_STEP_DETAILS.length;
  const counterMode: RitualMode | null =
    step.id === 4 ? 'tawaf' : step.id === 7 ? 'sai' : null;

  useEffect(() => {
    setVisibleMeanings({});
  }, [stepId]);

  useEffect(() => {
    if (!hajiSheetOpen) {
      setKeyboardHeight(0);
      return;
    }
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, e => {
      setKeyboardHeight(e.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [hajiSheetOpen]);

  useEffect(() => {
    if (!isStarted) {
      return;
    }
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isStarted]);

  const durationSec = progress.startedAt
    ? Math.floor(
      ((progress.endedAt ?? nowMs) - progress.startedAt) / 1000,
    )
    : 0;

  const toggleMeaning = (index: number) => {
    setVisibleMeanings(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleUploadPicture = () => {
    setUploadSheetOpen(true);
  };

  const handlePickCamera = async () => {
    setUploadSheetOpen(false);
    const uri = await pickStepImageFromCamera();
    if (uri) {
      setStepPhoto(step.id, uri);
    }
  };

  const handlePickGallery = async () => {
    setUploadSheetOpen(false);
    const uri = await pickStepImageFromGallery();
    if (uri) {
      setStepPhoto(step.id, uri);
    }
  };

  const handleRemovePhoto = () => {
    setUploadSheetOpen(false);
    setStepPhoto(step.id, null);
  };

  const isGuideMode = hideViewReport;
  const isManualStartStep = (id: number) => id === 4 || id === 7;

  const handleTimerCTA = () => {
    if (isCompleted) {
      return;
    }
    if (!isStarted) {
      startStep(step.id);
      if (counterMode) {
        onOpenCounter(counterMode);
      }
      return;
    }
    if (isLast) {
      setHajiError('');
      setHajiSheetOpen(true);
    } else {
      const nextStepId = step.id + 1;
      completeStep(step.id);
      // Do NOT auto-start steps 4 (Tawaf) or 7 (Saʿi)
      if (!isManualStartStep(nextStepId)) {
        startStep(nextStepId);
      }
      onNavigateStep(nextStepId);
    }
  };

  const handleConfirmFinishUmrah = () => {
    const trimmed = hajiName.trim();
    if (!trimmed) {
      setHajiError('Please enter Haji name');
      return;
    }
    setHajiError('');
    setHajiSheetOpen(false);
    const record = finishUmrah(trimmed);
    setHajiName('');
    if (onUmrahFinished) {
      onUmrahFinished(record);
    } else {
      onViewReport();
    }
  };

  const handleNextPress = () => {
    if (isLast) {
      return;
    }
    const nextStepId = step.id + 1;
    if (isGuideMode) {
      onNavigateStep(nextStepId);
      return;
    }
    if (!isCompleted) {
      return;
    }
    const nextProgress = steps[nextStepId];
    // Do NOT auto-start steps 4 (Tawaf) or 7 (Saʿi)
    if (
      !isManualStartStep(nextStepId) &&
      (!nextProgress || nextProgress.status === 'not_started')
    ) {
      startStep(nextStepId);
    }
    onNavigateStep(nextStepId);
  };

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

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.backBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <AppText font="latoBold" size={16} color={colors.primary}>
            ←
          </AppText>
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <AppText
            font="latoRegular"
            size={11.5}
            color={colors.textSecondary}
            style={styles.stepEyebrow}
          >
            {t('stepDetail.stepOf', {
              step: step.id,
              total: UMRAH_STEP_DETAILS.length,
            })}
          </AppText>
          <AppText
            font="display"
            size={23}
            color={colors.primary}
            numberOfLines={1}
            style={styles.headerTitle}
          >
            {step.name}
          </AppText>
        </View>

        {counterMode && !isGuideMode ? (
          <Pressable
            onPress={() => onOpenCounter(counterMode)}
            style={({ pressed }) => [
              styles.openCounterPill,
              {
                backgroundColor: colors.goldBadgeBackground,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <AppText
              font="latoBold"
              size={11}
              color={colors.goldBadgeText}
            >
              {t('stepDetail.openCounter')}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Photo Banner Card */}
        <Pressable
          onPress={() => setImageOpen(true)}
          style={[styles.photoCard, SHADOWS.card, { borderColor: colors.border }]}
        >
          <Image
            source={activeImageSource}
            style={styles.bannerImage}
            resizeMode="cover"
          />

        </Pressable>

        {/* Upload Picture Row (hidden in Guide browse mode) */}
        {!isGuideMode ? (
          <View style={styles.uploadRow}>
            <Pressable
              onPress={handleUploadPicture}
              style={({ pressed }) => [
                styles.uploadPill,
                {
                  backgroundColor: isDark ? colors.primary : colors.primaryDark,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
              accessibilityRole="button"
            >
              <AppIcon
                name="camera"
                color={colors.textOnPrimary}
                size={wp(4.1)}
              />
              <AppText
                font="latoBold"
                size={12.5}
                color={colors.textOnPrimary}
              >
                {customPhotoUri
                  ? t('stepDetail.changePicture')
                  : t('stepDetail.uploadPicture')}
              </AppText>
            </Pressable>

            {customPhotoUri ? (
              <AppText
                font="latoMedium"
                size={11.5}
                color={colors.primary}
              >
                {t('common.savedOnDevice')}
              </AppText>
            ) : null}
          </View>
        ) : null}

        {/* Description */}
        <AppText
          font="latoRegular"
          size={13.5}
          color={colors.textPrimary}
          style={styles.description}
        >
          {step.description}
        </AppText>

        {/* Step Timer Card (hidden in Guide browse mode) */}
        {!isGuideMode ? (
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
          <View style={styles.timerGrid}>
            <View style={styles.timerCol}>
              <AppText
                font="latoRegular"
                size={11}
                color={colors.textSecondary}
                style={styles.timerLabel}
              >
                {t('common.start')}
              </AppText>
              <AppText
                font="latoBold"
                size={14}
                color={colors.primary}
              >
                {formatClockHHMM(progress.startedAt)}
              </AppText>
            </View>

            <View style={styles.timerCol}>
              <AppText
                font="latoRegular"
                size={11}
                color={colors.textSecondary}
                style={styles.timerLabel}
              >
                {t('common.end')}
              </AppText>
              <AppText
                font="latoBold"
                size={14}
                color={colors.primary}
              >
                {formatClockHHMM(progress.endedAt)}
              </AppText>
            </View>

            <View style={styles.timerCol}>
              <AppText
                font="latoRegular"
                size={11}
                color={colors.textSecondary}
                style={styles.timerLabel}
              >
                {t('common.duration')}
              </AppText>
              <AppText
                font="latoBold"
                size={14}
                color={colors.primary}
                style={styles.tabular}
              >
                {progress.startedAt ? formatDuration(durationSec) : '-'}
              </AppText>
            </View>
          </View>

          <Pressable
            onPress={handleTimerCTA}
            disabled={isCompleted}
            style={({ pressed }) => [
              styles.timerBtn,
              isCompleted
                ? { backgroundColor: colors.primarySoft }
                : {
                  backgroundColor: isDark
                    ? colors.primary
                    : colors.primaryDark,
                  opacity: pressed ? 0.88 : 1,
                },
            ]}
          >
            <AppIcon
              name={isCompleted || isStarted ? 'checkCircle' : 'play'}
              color={isCompleted ? colors.primary : colors.textOnPrimary}
              size={isCompleted || isStarted ? wp(4.4) : wp(3.8)}
            />
            <AppText
              font="latoBold"
              size={13.5}
              color={isCompleted ? colors.primary : colors.textOnPrimary}
            >
              {isCompleted
                ? t('stepDetail.stepCompleted')
                : isStarted
                  ? isLast
                    ? t('stepDetail.finishUmrah')
                    : t('stepDetail.completeStep')
                  : t('stepDetail.startThisStep')}
            </AppText>
          </Pressable>
        </View>
        ) : null}

        {/* How To Do It */}
        <AppText
          font="display"
          size={20}
          color={colors.primary}
          style={styles.sectionTitle}
        >
          {t('stepDetail.howToDoIt')}
        </AppText>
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
          {step.howToDo.map((line, index) => (
            <View
              key={line}
              style={[
                styles.bulletRow,
                index === step.howToDo.length - 1 ? styles.noMargin : null,
              ]}
            >
              <View
                style={[
                  styles.bulletDot,
                  { backgroundColor: colors.primary },
                ]}
              />
              <AppText
                font="latoRegular"
                size={13}
                color={colors.textPrimary}
                style={styles.bulletText}
              >
                {line}
              </AppText>
            </View>
          ))}
        </View>

        {/* Duas for this step */}
        {step.duas.length > 0 ? (
          <>
            <AppText
              font="display"
              size={20}
              color={colors.primary}
              style={styles.sectionTitle}
            >
              {t('stepDetail.duasForStep')}
            </AppText>
            {step.duas.map((dua, index) => {
              const showMeaning = Boolean(visibleMeanings[index]);
              return (
                <View
                  key={dua.title}
                  style={[
                    styles.card,
                    SHADOWS.card,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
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
                    size={12.5}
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
                    onPress={() => toggleMeaning(index)}
                    style={({ pressed }) => [
                      styles.meaningPill,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.surface,
                        opacity: pressed ? 0.8 : 1,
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
          </>
        ) : null}

        {/* Optional Note */}
        {step.note ? (
          <View
            style={[
              styles.noteCard,
              {
                backgroundColor: colors.backgroundSubtle,
                borderColor: colors.border,
              },
            ]}
          >
            <AppText
              font="latoRegular"
              size={12.5}
              color={colors.textSecondary}
              style={styles.noteText}
            >
              {step.note}
            </AppText>
          </View>
        ) : null}
      </ScrollView>

      {/* Fixed Bottom Navigation Bar (Previous / Next only when completed or Guide mode) */}
      {!isFirst || isCompleted || (isGuideMode && !isLast) ? (
        <View
          style={[
            styles.footerBar,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              paddingBottom: Math.max(insets.bottom, hp(1.2)),
            },
          ]}
        >
          {!isFirst ? (
            <Pressable
              onPress={() => onNavigateStep(step.id - 1)}
              style={({ pressed }) => [
                styles.navBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText font="latoSemibold" size={13} color={colors.textPrimary}>
                {`‹  ${t('common.previous')}`}
              </AppText>
            </Pressable>
          ) : (
            <View />
          )}

          {!isLast && (isCompleted || isGuideMode) ? (
            <Pressable
              onPress={handleNextPress}
              style={({ pressed }) => [
                styles.navBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText font="latoBold" size={13} color={colors.primary}>
                {`${t('common.next')}  ›`}
              </AppText>
            </Pressable>
          ) : isLast && isCompleted && !hideViewReport ? (
            <Pressable
              onPress={onViewReport}
              style={({ pressed }) => [
                styles.navBtnSolid,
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
                size={13}
                color={colors.textOnPrimary}
              >
                {`${t('stepDetail.viewReport')}  ›`}
              </AppText>
            </Pressable>
          ) : (
            <View />
          )}
        </View>
      ) : null}

      {/* Custom Bottom Sheet Modal for Upload Picture */}
      <Modal
        visible={uploadSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadSheetOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setUploadSheetOpen(false)}
          />
          <View
            style={[
              styles.sheetContainer,
              SHADOWS.soft,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, hp(2)) + hp(1),
              },
            ]}
          >
            <View
              style={[
                styles.sheetHandle,
                { backgroundColor: colors.border },
              ]}
            />

            <AppText
              font="display"
              size={24}
              color={colors.primary}
              style={styles.sheetTitle}
            >
              {customPhotoUri
                ? t('stepDetail.updatePicture')
                : t('stepDetail.uploadPicture')}
            </AppText>
            <AppText
              font="latoRegular"
              size={12.5}
              color={colors.textSecondary}
              style={styles.sheetSubtitle}
            >
              {`Step ${step.id} · ${step.name}`}
            </AppText>

            {/* Take Photo */}
            <Pressable
              onPress={handlePickCamera}
              style={({ pressed }) => [
                styles.sheetOption,
                {
                  backgroundColor: colors.backgroundSubtle,
                  borderColor: colors.border,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.sheetIconBadge,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <AppIcon name="camera" color={colors.primary} size={wp(5.2)} />
              </View>
              <View style={styles.sheetOptionText}>
                <AppText font="latoBold" size={14} color={colors.textPrimary}>
                  {t('stepDetail.takePhoto')}
                </AppText>
                <AppText
                  font="latoRegular"
                  size={11.5}
                  color={colors.textSecondary}
                >
                  {t('stepDetail.takePhotoDesc')}
                </AppText>
              </View>
            </Pressable>

            {/* Choose from Gallery */}
            <Pressable
              onPress={handlePickGallery}
              style={({ pressed }) => [
                styles.sheetOption,
                {
                  backgroundColor: colors.backgroundSubtle,
                  borderColor: colors.border,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.sheetIconBadge,
                  { backgroundColor: colors.goldBadgeBackground },
                ]}
              >
                <AppIcon
                  name="gallery"
                  color={colors.goldBadgeText}
                  size={wp(5.2)}
                />
              </View>
              <View style={styles.sheetOptionText}>
                <AppText font="latoBold" size={14} color={colors.textPrimary}>
                  {t('stepDetail.chooseGallery')}
                </AppText>
                <AppText
                  font="latoRegular"
                  size={11.5}
                  color={colors.textSecondary}
                >
                  {t('stepDetail.chooseGalleryDesc')}
                </AppText>
              </View>
            </Pressable>

            {/* Remove Photo (only when custom photo exists) */}
            {customPhotoUri ? (
              <Pressable
                onPress={handleRemovePhoto}
                style={({ pressed }) => [
                  styles.sheetOption,
                  {
                    backgroundColor: colors.surface,
                    borderColor: '#E5B4B4',
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <View style={styles.sheetRemoveBadge}>
                  <AppIcon name="close" color="#C81E1E" size={wp(4.6)} />
                </View>
                <View style={styles.sheetOptionText}>
                  <AppText font="latoBold" size={14} color="#C81E1E">
                    {t('stepDetail.removePhoto')}
                  </AppText>
                  <AppText
                    font="latoRegular"
                    size={11.5}
                    color={colors.textSecondary}
                  >
                    {t('stepDetail.removePhotoDesc')}
                  </AppText>
                </View>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => setUploadSheetOpen(false)}
              style={({ pressed }) => [
                styles.sheetCancelBtn,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText
                font="latoSemibold"
                size={13.5}
                color={colors.textPrimary}
              >
                {t('common.cancel')}
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Custom Bottom Sheet Modal for Haji Name on Finish Umrah */}
      <Modal
        visible={hajiSheetOpen}
        transparent
        statusBarTranslucent
        animationType="slide"
        onRequestClose={() => {
          Keyboard.dismiss();
          setHajiSheetOpen(false);
        }}
      >
        <KeyboardAvoidingView
          style={[
            styles.sheetBackdrop,
            Platform.OS === 'android' && keyboardHeight > 0
              ? { paddingBottom: keyboardHeight }
              : null,
          ]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              Keyboard.dismiss();
              setHajiSheetOpen(false);
            }}
          />
          <View
            style={[
              styles.sheetContainer,
              SHADOWS.soft,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                paddingBottom:
                  keyboardHeight > 0
                    ? hp(1.8)
                    : Math.max(insets.bottom, hp(2)) + hp(1),
              },
            ]}
          >
            <View
              style={[
                styles.sheetHandle,
                { backgroundColor: colors.border },
              ]}
            />

            <AppText
              font="display"
              size={24}
              color={colors.primary}
              style={styles.sheetTitle}
            >
              {t('stepDetail.finishUmrah')}
            </AppText>
            <AppText
              font="latoRegular"
              size={12.5}
              color={colors.textSecondary}
              style={styles.sheetSubtitle}
            >
              Enter the Haji name to display on your Umrah report and PDF.
            </AppText>

            <TextInput
              value={hajiName}
              onChangeText={value => {
                setHajiName(value);
                if (hajiError) {
                  setHajiError('');
                }
              }}
              placeholder="Enter Haji name"
              placeholderTextColor={colors.textSecondary}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleConfirmFinishUmrah}
              style={[
                styles.hajiInput,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.backgroundSubtle,
                  borderColor: hajiError ? '#C81E1E' : colors.border,
                },
              ]}
            />

            {hajiError ? (
              <AppText
                font="latoMedium"
                size={11.5}
                color="#C81E1E"
                style={styles.hajiErrorText}
              >
                {hajiError}
              </AppText>
            ) : null}

            <Pressable
              onPress={handleConfirmFinishUmrah}
              style={({ pressed }) => [
                styles.hajiSubmitBtn,
                {
                  backgroundColor: isDark ? colors.primary : colors.primaryDark,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <AppIcon
                name="checkCircle"
                color={colors.textOnPrimary}
                size={wp(4.4)}
              />
              <AppText
                font="latoBold"
                size={14}
                color={colors.textOnPrimary}
              >
                Complete &amp; View Report
              </AppText>
            </Pressable>

            <Pressable
              onPress={() => setHajiSheetOpen(false)}
              style={({ pressed }) => [
                styles.sheetCancelBtn,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText
                font="latoSemibold"
                size={13.5}
                color={colors.textPrimary}
              >
                {t('common.cancel')}
              </AppText>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Enlarged Photo Modal */}
      <Modal
        visible={imageOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setImageOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setImageOpen(false)}
          />
          <Image
            source={activeImageSource}
            style={styles.modalImage}
            resizeMode="contain"
          />
          <Pressable
            onPress={() => setImageOpen(false)}
            style={[
              styles.modalClosePill,
              { backgroundColor: colors.surface },
            ]}
          >
            <AppText font="latoBold" size={13} color={colors.primary}>
              {t('common.close')}
            </AppText>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.2),
    gap: wp(2.8),
  },
  backBtn: {
    width: wp(9.5),
    height: wp(9.5),
    borderRadius: wp(4.75),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
  },
  stepEyebrow: {
    lineHeight: RFValue(15),
  },
  headerTitle: {
    lineHeight: RFValue(28),
  },
  openCounterPill: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.75),
    borderRadius: RADIUS.pill,
  },
  scrollContent: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(3),
  },
  photoCard: {
    borderRadius: wp(4),
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: hp(1.2),
  },
  bannerImage: {
    width: '100%',
    height: hp(24),
  },
  enlargeBadge: {
    position: 'absolute',
    right: wp(3),
    bottom: hp(1.2),
    backgroundColor: 'rgba(18, 28, 24, 0.78)',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: RADIUS.pill,
  },
  uploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.6),
  },
  uploadPill: {
    flexDirection: 'row',
    gap: wp(2),
    paddingHorizontal: wp(4.4),
    paddingVertical: hp(0.95),
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    lineHeight: RFValue(20),
    marginBottom: hp(1.6),
  },
  card: {
    borderRadius: wp(4),
    borderWidth: 1,
    padding: wp(4),
    marginBottom: hp(1.8),
  },
  timerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: hp(1.8),
  },
  timerCol: {
    alignItems: 'center',
  },
  timerLabel: {
    marginBottom: hp(0.3),
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  timerBtn: {
    flexDirection: 'row',
    gap: wp(2.2),
    height: hp(5.6),
    minHeight: 44,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    lineHeight: RFValue(26),
    marginBottom: hp(1),
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: hp(1),
    gap: wp(2.6),
  },
  noMargin: {
    marginBottom: 0,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: hp(0.9),
  },
  bulletText: {
    flex: 1,
    lineHeight: RFValue(19),
  },
  duaTitle: {
    marginBottom: hp(0.25),
  },
  duaWhen: {
    marginBottom: hp(1.4),
    lineHeight: RFValue(16),
  },
  duaArabic: {
    lineHeight: RFValue(36),
    marginBottom: hp(1.2),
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
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(0.7),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  noteCard: {
    borderRadius: wp(3.5),
    borderWidth: 1,
    padding: wp(3.6),
    marginBottom: hp(2),
  },
  noteText: {
    lineHeight: RFValue(18),
  },
  footerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingTop: hp(1.2),
    borderTopWidth: 1,
  },
  navBtn: {
    paddingHorizontal: wp(4.8),
    height: hp(5.2),
    minHeight: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnSolid: {
    paddingHorizontal: wp(5.2),
    height: hp(5.2),
    minHeight: 42,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(4),
  },
  modalImage: {
    width: '100%',
    height: hp(52),
    marginBottom: hp(2),
  },
  modalClosePill: {
    paddingHorizontal: wp(6),
    paddingVertical: hp(1),
    borderRadius: RADIUS.pill,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    borderTopLeftRadius: wp(6),
    borderTopRightRadius: wp(6),
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
  },
  sheetHandle: {
    width: wp(11),
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: hp(1.8),
  },
  sheetTitle: {
    lineHeight: RFValue(29),
    marginBottom: hp(0.3),
  },
  sheetSubtitle: {
    lineHeight: RFValue(17),
    marginBottom: hp(2),
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: wp(3.6),
    borderWidth: 1,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.45),
    marginBottom: hp(1.2),
    gap: wp(3.2),
  },
  sheetIconBadge: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(2.8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRemoveBadge: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(2.8),
    backgroundColor: 'rgba(200, 30, 30, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionText: {
    flex: 1,
    gap: 2,
  },
  sheetCancelBtn: {
    height: hp(5.4),
    minHeight: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(0.8),
  },
  hajiInput: {
    height: hp(6),
    minHeight: 48,
    borderRadius: wp(3.2),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    fontFamily: 'Lato-Medium',
    fontSize: RFValue(14.5),
    marginBottom: hp(1),
  },
  hajiErrorText: {
    marginBottom: hp(1),
    paddingHorizontal: wp(1),
  },
  hajiSubmitBtn: {
    flexDirection: 'row',
    gap: wp(2),
    height: hp(5.6),
    minHeight: 46,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(0.6),
    marginBottom: hp(0.4),
  },
});
