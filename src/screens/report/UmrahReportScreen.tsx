import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
  formatHistoryDate,
  formatShortDuration,
  StepProgress,
  UmrahHistoryRecord,
  useUmrah,
} from '../../context/UmrahContext';
import { exportUmrahReportPdf, PdfReportRow } from '../../utils/pdfReport';
import { hp, RFValue, wp } from '../../utils/responsive';

export interface UmrahReportScreenProps {
  /** Selected history record, or null to show the active/current session report. */
  record?: UmrahHistoryRecord | null;
  onBack: () => void;
  onStartNextUmrah: () => void;
}

/**
 * Umrah Report & PDF screen faithfully matching "6. Umrah Report & PDF":
 * - Back circle button + "Umrah report" header
 * - Emerald hero summary card with gold check badge, date, total duration & Tawaf/Saʿi counts
 * - Full 9-step timing table (Step | Start | End | Time) + "Total step time" footer
 * - "Download PDF report" button generating & opening a real A4 PDF on Android (Share fallback on iOS/unlinked)
 * - "Start next Umrah" outlined pill button
 */
export const UmrahReportScreen: React.FC<UmrahReportScreenProps> = ({
  record,
  onBack,
  onStartNextUmrah: _onStartNextUmrah,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const { steps: liveSteps, tawaf, sai } = useUmrah();

  const [exporting, setExporting] = useState(false);

  const reportData = useMemo(() => {
    const stepsSource: Record<number, StepProgress> =
      record?.stepsSnapshot ?? liveSteps;
    const tawafSets = record ? record.tawafSets : tawaf.completedSets.length;
    const saiSets = record ? record.saiSets : sai.completedSets.length;
    const reportTimestamp = record?.endedAt ?? Date.now();
    const dateLabel = formatHistoryDate(reportTimestamp);
    const hajiName = record?.hajiName?.trim() || undefined;

    let totalStepSec = 0;
    const savedPhotosMap = record?.stepPhotos ?? {};
    const rows: PdfReportRow[] = UMRAH_STEP_DETAILS.map(step => {
      const progress = stepsSource[step.id];
      const hasStart = Boolean(progress?.startedAt);
      const hasEnd = Boolean(progress?.endedAt);
      const stepSec =
        hasStart && hasEnd
          ? Math.max(
            0,
            Math.floor(
              ((progress.endedAt as number) -
                (progress.startedAt as number)) /
              1000,
            ),
          )
          : 0;
      totalStepSec += stepSec;

      const stepDisplay =
        step.id === 3
          ? `${step.id}. Masjid al-Haram`
          : `${step.id}. ${step.name}`;

      const photoUri =
        savedPhotosMap[step.id] ?? progress?.customPhotoUri ?? undefined;

      return {
        step: stepDisplay,
        start: hasStart ? formatClockHHMM(progress.startedAt) : '-',
        end: hasEnd ? formatClockHHMM(progress.endedAt) : '-',
        duration: stepSec > 0 ? formatShortDuration(stepSec) : '-',
        photoUri: photoUri ?? undefined,
      };
    });

    const photos = rows.filter(
      (r): r is PdfReportRow & { photoUri: string } => Boolean(r.photoUri),
    );

    const totalSessionSec = record?.durationSec ?? totalStepSec;
    const summaryLine = `Total ${formatShortDuration(
      totalSessionSec,
    )}  ·  Tawaf ${tawafSets} · Saʿi ${saiSets}`;
    const totalStepTime = formatShortDuration(totalStepSec);

    return {
      hajiName,
      dateLabel,
      summaryLine,
      totalStepTime,
      rows,
      photos,
      fileName: `Umrah_Report_${reportTimestamp}.pdf`,
    };
  }, [liveSteps, record, sai.completedSets.length, tawaf.completedSets.length]);

  const handleDownloadPdf = async () => {
    if (exporting) {
      return;
    }
    setExporting(true);
    try {
      const res = await exportUmrahReportPdf({
        title: t('report.heroTitle'),
        hajiName: reportData.hajiName,
        dateLabel: reportData.dateLabel,
        summaryLine: reportData.summaryLine,
        totalStepTime: reportData.totalStepTime,
        fileName: reportData.fileName,
        rows: reportData.rows,
      });

      if (res.success && res.mode === 'pdf') {
        Alert.alert(
          t('report.pdfSavedTitle'),
          res.opened
            ? `Saved to ${res.path} and opened.`
            : `Saved to ${res.path}.`,
        );
      }
    } finally {
      setExporting(false);
    }
  };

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

        <AppText
          font="display"
          size={26}
          color={colors.primary}
          style={styles.headerTitle}
        >
          {t('report.title')}
        </AppText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Emerald Summary Hero Card */}
        <View
          style={[
            styles.heroCard,
            SHADOWS.soft,
            {
              backgroundColor: isDark ? '#0D3B2C' : colors.primaryDark,
            },
          ]}
        >
          <View
            style={[
              styles.goldSeal,
              { backgroundColor: colors.goldBadgeBackground },
            ]}
          >
            <AppIcon
              name="checkCircle"
              color={colors.goldBadgeText}
              size={wp(6.8)}
            />
          </View>

          <AppText
            font="display"
            size={24}
            color="#FFFFFF"
            align="center"
            style={styles.heroTitle}
          >
            {t('report.heroTitle')}
          </AppText>

          {reportData.hajiName ? (
            <AppText
              font="latoBold"
              size={14}
              color="#FFFFFF"
              align="center"
              style={styles.heroHajiName}
            >
              {`Haji: ${reportData.hajiName}`}
            </AppText>
          ) : null}

          <AppText
            font="latoRegular"
            size={12.5}
            color="rgba(210, 240, 226, 0.9)"
            align="center"
            style={styles.heroDate}
          >
            {reportData.dateLabel}
          </AppText>

          <AppText
            font="latoBold"
            size={12.5}
            color={colors.goldBadgeBackground}
            align="center"
          >
            {reportData.summaryLine}
          </AppText>
        </View>

        {/* 9-Step Report Table Card */}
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
              style={styles.colStep}
            >
              {t('common.step')}
            </AppText>
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colClock}
            >
              {t('common.start')}
            </AppText>
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colClock}
            >
              {t('common.end')}
            </AppText>
            <AppText
              font="latoBold"
              size={11.5}
              color={colors.primary}
              style={styles.colTime}
            >
              {t('common.time')}
            </AppText>
          </View>

          {reportData.rows.map(row => (
            <View
              key={row.step}
              style={[
                styles.tableRow,
                { borderBottomColor: colors.border },
              ]}
            >
              <AppText
                font="latoRegular"
                size={12}
                color={colors.textPrimary}
                numberOfLines={1}
                style={styles.colStep}
              >
                {row.step}
              </AppText>
              <AppText
                font="latoRegular"
                size={11.5}
                color={colors.textSecondary}
                style={styles.colClock}
              >
                {row.start}
              </AppText>
              <AppText
                font="latoRegular"
                size={11.5}
                color={colors.textSecondary}
                style={styles.colClock}
              >
                {row.end}
              </AppText>
              <AppText
                font="latoBold"
                size={11.5}
                color={colors.primary}
                style={styles.colTime}
              >
                {row.duration}
              </AppText>
            </View>
          ))}

          <View style={styles.totalRow}>
            <AppText
              font="latoBold"
              size={13}
              color={colors.primary}
            >
              {t('report.totalStepTime')}
            </AppText>
            <AppText
              font="latoBold"
              size={13}
              color={colors.primary}
            >
              {reportData.totalStepTime}
            </AppText>
          </View>
        </View>

        {/* Uploaded Step Photos Preview */}
        {reportData.photos.length > 0 ? (
          <View
            style={[
              styles.photosSection,
              SHADOWS.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <AppText
              font="display"
              size={20}
              color={colors.primary}
              style={styles.photosHeading}
            >
              {t('report.stepPhotos')}
            </AppText>
            <View style={styles.photosGrid}>
              {reportData.photos.map(item => (
                <View
                  key={item.step}
                  style={[
                    styles.photoCard,
                    {
                      backgroundColor: colors.backgroundSubtle,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: item.photoUri }}
                    style={styles.photoImg}
                    resizeMode="cover"
                  />
                  <AppText
                    font="latoSemibold"
                    size={11}
                    color={colors.textPrimary}
                    numberOfLines={1}
                    style={styles.photoCaption}
                  >
                    {item.step}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Action Buttons */}
        <Pressable
          onPress={handleDownloadPdf}
          disabled={exporting}
          style={({ pressed }) => [
            styles.downloadBtn,
            {
              backgroundColor: isDark ? colors.primary : colors.primaryDark,
              opacity: pressed || exporting ? 0.85 : 1,
            },
          ]}
          accessibilityRole="button"
        >
          {exporting ? (
            <ActivityIndicator size="small" color={colors.textOnPrimary} />
          ) : (
            <>
              <AppIcon
                name="download"
                color={colors.textOnPrimary}
                size={wp(4.4)}
              />
              <AppText
                font="latoBold"
                size={14}
                color={colors.textOnPrimary}
              >
                {t('report.downloadPdf')}
              </AppText>
            </>
          )}
        </Pressable>


      </ScrollView>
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
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(1.4),
    gap: wp(3.2),
  },
  backBtn: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    lineHeight: RFValue(31),
  },
  scrollContent: {
    paddingHorizontal: wp(4.5),
    paddingBottom: hp(3.5),
  },
  heroCard: {
    borderRadius: wp(4.8),
    paddingHorizontal: wp(5),
    paddingVertical: hp(3),
    alignItems: 'center',
    marginBottom: hp(2),
  },
  goldSeal: {
    width: wp(13.5),
    height: wp(13.5),
    borderRadius: wp(6.75),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.5),
  },
  heroTitle: {
    lineHeight: RFValue(29),
    marginBottom: hp(0.45),
  },
  heroHajiName: {
    lineHeight: RFValue(20),
    marginBottom: hp(0.4),
  },
  heroDate: {
    lineHeight: RFValue(18),
    marginBottom: hp(0.8),
  },
  tableCard: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingTop: hp(1.6),
    paddingBottom: hp(1.4),
    marginBottom: hp(2.2),
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: hp(1),
    borderBottomWidth: 1,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(1.35),
    borderBottomWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: hp(1.5),
    paddingBottom: hp(0.3),
  },
  colStep: {
    flex: 2.35,
    paddingRight: wp(2),
  },
  colClock: {
    flex: 0.9,
    fontVariant: ['tabular-nums'],
  },
  colTime: {
    flex: 0.85,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  downloadBtn: {
    flexDirection: 'row',
    gap: wp(2.4),
    height: hp(5.8),
    minHeight: 48,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.2),
  },
  nextUmrahBtn: {
    height: hp(5.8),
    minHeight: 48,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photosSection: {
    borderRadius: wp(4.2),
    borderWidth: 1,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
    marginBottom: hp(2.2),
  },
  photosHeading: {
    lineHeight: RFValue(25),
    marginBottom: hp(1.2),
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: wp(2.5),
  },
  photoCard: {
    width: '48%',
    borderRadius: wp(3),
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: hp(0.6),
  },
  photoImg: {
    width: '100%',
    height: hp(13),
  },
  photoCaption: {
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.6),
  },
});
