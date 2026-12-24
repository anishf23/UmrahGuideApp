import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  ListRenderItem,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { NestedTranslationKey } from '../../i18n';
import { hp, RFValue, wp } from '../../utils/responsive';
import { OnboardingIcon, OnboardingIconName } from './OnboardingIcon';

const KAABA_BACKGROUND = require('../../assets/images/kaaba-bg.jpg');
const FADE_OVERLAY_LIGHT = require('../../assets/images/splash-fade-light.png');
const FADE_OVERLAY_DARK = require('../../assets/images/splash-fade-dark.png');

interface SlideFeature {
  icon: OnboardingIconName;
  labelKey: NestedTranslationKey;
}

interface OnboardingSlide {
  id: string;
  titleKey: NestedTranslationKey;
  subtitleKey: NestedTranslationKey;
  descKey: NestedTranslationKey;
  features: [SlideFeature, SlideFeature, SlideFeature];
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'welcome',
    titleKey: 'onboarding.slide1Title',
    subtitleKey: 'onboarding.slide1Subtitle',
    descKey: 'onboarding.slide1Desc',
    features: [
      { icon: 'timer', labelKey: 'onboarding.slide1Feature1' },
      { icon: 'book', labelKey: 'onboarding.slide1Feature2' },
      { icon: 'repeat', labelKey: 'onboarding.slide1Feature3' },
    ],
  },
  {
    id: 'duas',
    titleKey: 'onboarding.slide2Title',
    subtitleKey: 'onboarding.slide2Subtitle',
    descKey: 'onboarding.slide2Desc',
    features: [
      { icon: 'globe', labelKey: 'onboarding.slide2Feature1' },
      { icon: 'reading', labelKey: 'onboarding.slide2Feature2' },
      { icon: 'steps', labelKey: 'onboarding.slide2Feature3' },
    ],
  },
  {
    id: 'tawaf',
    titleKey: 'onboarding.slide3Title',
    subtitleKey: 'onboarding.slide3Subtitle',
    descKey: 'onboarding.slide3Desc',
    features: [
      { icon: 'rounds', labelKey: 'onboarding.slide3Feature1' },
      { icon: 'prayer', labelKey: 'onboarding.slide3Feature2' },
      { icon: 'checklist', labelKey: 'onboarding.slide3Feature3' },
    ],
  },
];

export interface OnboardingScreenProps {
  /** Called when the user taps Skip or finishes the last onboarding slide. */
  onDone?: () => void;
}

/**
 * 3-slide Onboarding screen shown right after SplashScreen, styled to match
 * the "1. Onboarding & Welcome" design reference with full light/dark theme
 * and 10-language localization support.
 */
export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onDone,
}) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t, isRTL } = useLanguage();

  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isFirst = activeIndex === 0;
  const isLast = activeIndex === SLIDES.length - 1;

  const ctaLabel = useMemo(() => {
    if (isFirst) {
      return t('onboarding.getStarted');
    }
    if (isLast) {
      return t('onboarding.finish');
    }
    return t('onboarding.next');
  }, [isFirst, isLast, t]);

  const cardSurface = isDark
    ? 'rgba(18, 43, 34, 0.94)'
    : 'rgba(255, 255, 255, 0.94)';
  const pillSurface = isDark
    ? 'rgba(13, 35, 28, 0.90)'
    : 'rgba(255, 255, 255, 0.92)';
  const featureSurface = isDark ? colors.backgroundSubtle : colors.surface;

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const nextIndex = Math.round(offsetX / width);
    if (nextIndex >= 0 && nextIndex < SLIDES.length && nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  };

  const handleNext = () => {
    if (isLast) {
      onDone?.();
      return;
    }
    const nextIndex = activeIndex + 1;
    setActiveIndex(nextIndex);
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
  };

  const handleDotPress = (index: number) => {
    setActiveIndex(index);
    listRef.current?.scrollToIndex({ index, animated: true });
  };

  const renderSlide: ListRenderItem<OnboardingSlide> = ({ item }) => {
    return (
      <View style={[styles.slideWrapper, { width }]}>
        <View
          style={[
            styles.card,
            SHADOWS.card,
            {
              backgroundColor: cardSurface,
              borderColor: colors.border,
            },
          ]}
        >
          <AppText
            variant="displayTitle"
            font="display"
            color={colors.primary}
            size={30}
            align="center"
            style={styles.cardTitle}
          >
            {t(item.titleKey)}
          </AppText>

          <AppText
            font="latoBold"
            color={colors.textPrimary}
            size={14}
            align="center"
            style={styles.cardSubtitle}
          >
            {t(item.subtitleKey)}
          </AppText>

          <AppText
            font="latoRegular"
            color={colors.textSecondary}
            size={12.5}
            align="center"
            style={styles.cardDesc}
          >
            {t(item.descKey)}
          </AppText>

          <View
            style={[
              styles.featuresRow,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            {item.features.map(feature => (
              <View
                key={feature.labelKey}
                style={[
                  styles.featureCard,
                  {
                    backgroundColor: featureSurface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.featureIconWrap}>
                  <OnboardingIcon
                    name={feature.icon}
                    color={colors.primary}
                    size={wp(5.6)}
                  />
                </View>
                <AppText
                  font="latoSemibold"
                  color={colors.textPrimary}
                  size={10.5}
                  align="center"
                  numberOfLines={1}
                  style={styles.featureLabel}
                >
                  {t(feature.labelKey)}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ImageBackground
        source={KAABA_BACKGROUND}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <Image
          source={isDark ? FADE_OVERLAY_DARK : FADE_OVERLAY_LIGHT}
          style={styles.fadeOverlay}
          resizeMode="stretch"
        />

        <View
          style={[
            styles.overlay,
            {
              paddingTop: insets.top + hp(2.2),
              paddingBottom: Math.max(insets.bottom, hp(1.8)) + hp(1.6),
            },
          ]}
        >
          {/* Top Bar: Arabic brand badge & Skip button */}
          <View
            style={[
              styles.topBar,
              isRTL ? styles.rowReverse : styles.row,
            ]}
          >
            <View
              style={[
                styles.brandPill,
                SHADOWS.soft,
                {
                  backgroundColor: pillSurface,
                  borderColor: colors.bismillahBorder,
                },
              ]}
            >
              <AppText
                variant="arabicBadge"
                color={colors.bismillahText}
                size={16}
                style={styles.brandText}
              >
                {t('onboarding.badge')}
              </AppText>
            </View>

            {!isLast ? (
              <Pressable
                onPress={onDone}
                style={({ pressed }) => [
                  styles.skipPill,
                  SHADOWS.soft,
                  {
                    backgroundColor: pillSurface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('onboarding.skip')}
              >
                <AppText
                  font="latoSemibold"
                  color={colors.primary}
                  size={12.5}
                  style={styles.skipText}
                >
                  {t('onboarding.skip')}
                </AppText>
              </Pressable>
            ) : (
              <View style={styles.skipPlaceholder} />
            )}
          </View>

          {/* Bottom Sheet Carousel + Pagination + CTA */}
          <View style={styles.bottomSection}>
            <FlatList
              ref={listRef}
              data={SLIDES}
              keyExtractor={item => item.id}
              renderItem={renderSlide}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              bounces={false}
              onMomentumScrollEnd={handleScrollEnd}
              getItemLayout={(_, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              style={styles.carousel}
            />

            {/* Pagination Dots */}
            <View
              style={[
                styles.pagination,
                isRTL ? styles.rowReverse : styles.row,
              ]}
            >
              {SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <Pressable
                    key={slide.id}
                    onPress={() => handleDotPress(index)}
                    hitSlop={8}
                    style={[
                      styles.dot,
                      {
                        width: isActive ? wp(6.2) : wp(1.9),
                        backgroundColor: isActive
                          ? colors.primary
                          : colors.progressTrack,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                  />
                );
              })}
            </View>

            {/* Primary CTA Button */}
            <View style={styles.ctaContainer}>
              <Pressable
                onPress={handleNext}
                style={({ pressed }) => [
                  styles.ctaButton,
                  SHADOWS.soft,
                  {
                    backgroundColor: isDark
                      ? colors.primary
                      : colors.primaryDark,
                    opacity: pressed ? 0.88 : 1,
                  },
                ]}
                accessibilityRole="button"
              >
                <AppText
                  font="latoBold"
                  color={colors.textOnPrimary}
                  size={15}
                  style={styles.ctaText}
                >
                  {isRTL ? `←  ${ctaLabel}` : `${ctaLabel}  →`}
                </AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  fadeOverlay: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    paddingHorizontal: wp(4.5),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  brandPill: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.75),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandText: {
    lineHeight: RFValue(24),
    includeFontPadding: false,
  },
  skipPill: {
    paddingHorizontal: wp(4.2),
    paddingVertical: hp(0.9),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipText: {
    lineHeight: RFValue(17),
  },
  skipPlaceholder: {
    width: wp(16),
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
  },
  carousel: {
    flexGrow: 0,
    width: '100%',
  },
  slideWrapper: {
    paddingHorizontal: wp(4.5),
    justifyContent: 'flex-end',
  },
  card: {
    borderRadius: wp(6),
    borderWidth: 1,
    paddingHorizontal: wp(4.5),
    paddingTop: hp(2.8),
    paddingBottom: hp(2.4),
    alignItems: 'center',
  },
  cardTitle: {
    lineHeight: RFValue(36),
    marginBottom: hp(0.9),
  },
  cardSubtitle: {
    lineHeight: RFValue(20),
    marginBottom: hp(1.1),
  },
  cardDesc: {
    lineHeight: RFValue(19),
    paddingHorizontal: wp(2),
    marginBottom: hp(2.3),
    minHeight: hp(7.5),
  },
  featuresRow: {
    width: '100%',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  featureCard: {
    flex: 1,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: hp(1.4),
    paddingHorizontal: wp(1.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureIconWrap: {
    height: wp(6.6),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(0.65),
  },
  featureLabel: {
    lineHeight: RFValue(15),
  },
  pagination: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(1.8),
    marginTop: hp(2.2),
    marginBottom: hp(2.4),
  },
  dot: {
    height: hp(0.75),
    minHeight: 6,
    borderRadius: RADIUS.pill,
  },
  ctaContainer: {
    width: '100%',
    paddingHorizontal: wp(4.5),
  },
  ctaButton: {
    width: '100%',
    height: hp(6.4),
    minHeight: 50,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    lineHeight: RFValue(20),
    letterSpacing: 0.25,
  },
});
