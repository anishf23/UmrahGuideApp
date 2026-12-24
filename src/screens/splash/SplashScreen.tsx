import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ProgressBar } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { hp, RFValue, wp } from '../../utils/responsive';

const KAABA_BACKGROUND = require('../../assets/images/kaaba-bg.jpg');
const FADE_OVERLAY_LIGHT = require('../../assets/images/splash-fade-light.png');
const FADE_OVERLAY_DARK = require('../../assets/images/splash-fade-dark.png');

export interface SplashScreenProps {
  /** Called once the splash progress animation finishes. */
  onFinish?: () => void;
  /** Loading animation duration in milliseconds. */
  duration?: number;
}

/**
 * Splash screen matching the 1st screenshot design reference:
 * - Full-bleed Kaaba background image with smooth light/dark vertical fade
 * - Top Bismillah pill badge
 * - Warm gold Arabic badge ("دليل العمرة") below the Kaaba
 * - App title in custom CrimsonPro serif font + subtitle
 * - Centered animated loading progress bar near the bottom
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  duration = 2800,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();

  const topOpacity = useRef(new Animated.Value(0)).current;
  const topTranslateY = useRef(new Animated.Value(-hp(1.5))).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(hp(2))).current;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(topOpacity, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(topTranslateY, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 800,
        delay: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslateY, {
        toValue: 0,
        duration: 800,
        delay: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    entrance.start();

    return () => {
      entrance.stop();
    };
  }, [contentOpacity, contentTranslateY, topOpacity, topTranslateY]);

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
            styles.content,
            {
              paddingTop: insets.top + hp(4.5),
              paddingBottom: Math.max(insets.bottom, hp(2)) + hp(2.5),
            },
          ]}
        >
          {/* Top Bismillah pill badge */}
          <Animated.View
            style={[
              styles.bismillahPill,
              SHADOWS.soft,
              {
                backgroundColor: colors.bismillahBackground,
                borderColor: colors.bismillahBorder,
                opacity: topOpacity,
                transform: [{ translateY: topTranslateY }],
              },
            ]}
          >
            <AppText
              variant="arabicBadge"
              color={colors.bismillahText}
              size={17}
              align="center"
              style={styles.bismillahText}
            >
              {t('splash.bismillah')}
            </AppText>
          </Animated.View>

          {/* Bottom branding group positioned over the marble courtyard */}
          <Animated.View
            style={[
              styles.brandingGroup,
              {
                opacity: contentOpacity,
                transform: [{ translateY: contentTranslateY }],
              },
            ]}
          >
            <View
              style={[
                styles.goldBadge,
                {
                  backgroundColor: colors.goldBadgeBackground,
                  borderColor: colors.goldBadgeBorder,
                },
              ]}
            >
              <AppText
                variant="arabicTitle"
                color={colors.goldBadgeText}
                size={21}
                align="center"
                style={styles.goldBadgeText}
              >
                {t('splash.arabicBadge')}
              </AppText>
            </View>

            <AppText
              variant="displayTitle"
              font="display"
              color={colors.primary}
              size={36}
              align="center"
              style={styles.title}
            >
              {t('splash.title')}
            </AppText>

            <AppText
              variant="caption"
              color={colors.textSecondary}
              size={13}
              align="center"
              style={styles.subtitle}
            >
              {t('splash.subtitle')}
            </AppText>
          </Animated.View>

          {/* Bottom progress bar */}
          <View style={styles.progressContainer}>
            <ProgressBar
              duration={duration}
              startProgress={0.12}
              endProgress={1}
              width={wp(34)}
              height={Math.max(4, hp(0.62))}
              onComplete={onFinish}
            />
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(6),
  },
  bismillahPill: {
    paddingHorizontal: wp(5.5),
    paddingVertical: hp(0.95),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bismillahText: {
    lineHeight: RFValue(28),
    includeFontPadding: false,
  },
  brandingGroup: {
    marginTop: 'auto',
    marginBottom: hp(5.5),
    alignItems: 'center',
  },
  goldBadge: {
    paddingHorizontal: wp(7.5),
    paddingVertical: hp(1.35),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginBottom: hp(1.8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldBadgeText: {
    lineHeight: RFValue(30),
    includeFontPadding: false,
  },
  title: {
    lineHeight: RFValue(44),
    letterSpacing: 0.3,
    marginBottom: hp(0.8),
  },
  subtitle: {
    letterSpacing: 0.35,
    lineHeight: RFValue(19),
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: hp(1),
  },
});
