import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  ListRenderItem,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, AppText } from '../../components';
import { RADIUS, SHADOWS } from '../../constants/layout';
import { ALL_UMRAH_DUAS, DuaReaderItem } from '../../constants/umrahData';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { hp, RFValue, wp } from '../../utils/responsive';
import { getBoolean, setBoolean, STORAGE_KEYS } from '../../utils/storage';

export interface DuasScreenProps {
  onBack: () => void;
}

const FONT_SCALES = [1, 1.18, 1.36] as const;

/**
 * Swipeable 11-dua reader screen matching the uploaded design reference:
 * - Header: back circle button, step name + gold-outlined "X / 11" pill, "Aa" size toggle
 * - Horizontal paging FlatList for left/right swipe navigation
 * - Pagination dots + localized swipe hint caption
 * - One-time animated swipe-awareness guide shown on first open only
 */
export const DuasScreen: React.FC<DuasScreenProps> = ({ onBack }) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { t, isRTL } = useLanguage();

  const listRef = useRef<FlatList<DuaReaderItem>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [fontScaleIdx, setFontScaleIdx] = useState(0);
  const [showSwipeGuide, setShowSwipeGuide] = useState(false);

  const swipeAnim = useRef(new Animated.Value(0)).current;

  // Check one-time swipe awareness flag on first open
  useEffect(() => {
    let mounted = true;
    const checkGuide = async () => {
      const seen = await getBoolean(STORAGE_KEYS.HAS_SEEN_DUAS_SWIPE_GUIDE);
      if (mounted && !seen) {
        setShowSwipeGuide(true);
      }
    };
    checkGuide();
    return () => {
      mounted = false;
    };
  }, []);

  // Looping left <-> right swipe indicator animation inside awareness overlay
  useEffect(() => {
    if (!showSwipeGuide) {
      swipeAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(swipeAnim, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(swipeAnim, {
          toValue: -1,
          duration: 1100,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(swipeAnim, {
          toValue: 0,
          duration: 650,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [showSwipeGuide, swipeAnim]);

  const dismissSwipeGuide = () => {
    setShowSwipeGuide(false);
    setBoolean(STORAGE_KEYS.HAS_SEEN_DUAS_SWIPE_GUIDE, true);
  };

  const activeDua = ALL_UMRAH_DUAS[activeIndex] ?? ALL_UMRAH_DUAS[0];
  const scaleFactor = FONT_SCALES[fontScaleIdx];

  const handleCycleFontSize = () => {
    setFontScaleIdx(prev => (prev + 1) % FONT_SCALES.length);
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const nextIdx = Math.round(offsetX / width);
    if (nextIdx >= 0 && nextIdx < ALL_UMRAH_DUAS.length) {
      setActiveIndex(nextIdx);
    }
  };

  const handleDotPress = (index: number) => {
    setActiveIndex(index);
    listRef.current?.scrollToIndex({ index, animated: true });
  };

  const handTranslateX = swipeAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-wp(11), wp(11)],
  });

  const renderItem: ListRenderItem<DuaReaderItem> = ({ item }) => {
    return (
      <View style={[styles.slide, { width }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.cardScrollContent}
        >
          <View
            style={[
              styles.duaCard,
              SHADOWS.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            {/* "When" pill badge */}
            <View
              style={[
                styles.whenPill,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <AppText
                font="latoBold"
                size={11.5}
                color={colors.primary}
                align="center"
              >
                {item.when}
              </AppText>
            </View>

            {/* Title */}
            <AppText
              font="display"
              size={24}
              color={colors.primary}
              align="center"
              style={styles.duaTitle}
            >
              {item.title}
            </AppText>

            {/* Large Arabic text */}
            <AppText
              variant="arabicTitle"
              size={Math.round(25 * scaleFactor)}
              color={colors.textPrimary}
              align="center"
              style={[
                styles.duaArabic,
                { lineHeight: RFValue(Math.round(44 * scaleFactor)) },
              ]}
            >
              {item.arabic}
            </AppText>

            {/* Italic transliteration */}
            <AppText
              font="latoRegular"
              size={Math.round(13.5 * Math.min(scaleFactor, 1.2))}
              color={colors.textSecondary}
              align="center"
              style={styles.duaTranslit}
            >
              {item.transliteration}
            </AppText>

            {/* Meaning */}
            <AppText
              font="latoRegular"
              size={Math.round(14 * Math.min(scaleFactor, 1.2))}
              color={colors.textPrimary}
              align="center"
              style={styles.duaMeaning}
            >
              {item.meaning}
            </AppText>
          </View>
        </ScrollView>
      </View>
    );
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
      <View
        style={[
          styles.header,
          isRTL ? styles.rowReverse : styles.row,
        ]}
      >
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
          accessibilityLabel={t('common.back')}
        >
          <AppText font="latoBold" size={16} color={colors.primary}>
            {isRTL ? '→' : '←'}
          </AppText>
        </Pressable>

        <View
          style={[
            styles.headerCenter,
            isRTL ? styles.alignEnd : styles.alignStart,
          ]}
        >
          <AppText
            font="latoSemibold"
            size={12.5}
            color={colors.textSecondary}
            numberOfLines={1}
            style={styles.headerStepName}
          >
            {activeDua.stepName}
          </AppText>
          <View
            style={[
              styles.countPill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.goldBadgeBorder,
              },
            ]}
          >
            <AppText font="latoBold" size={11.5} color={colors.primary}>
              {`${activeIndex + 1} / ${ALL_UMRAH_DUAS.length}`}
            </AppText>
          </View>
        </View>

        <Pressable
          onPress={handleCycleFontSize}
          style={({ pressed }) => [
            styles.aaPill,
            {
              backgroundColor: colors.surface,
              borderColor: colors.goldBadgeBorder,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Change text size"
        >
          <AppText font="latoBold" size={13.5} color={colors.primary}>
            Aa
          </AppText>
        </Pressable>
      </View>

      {/* Horizontal Swipeable Dua Cards */}
      <FlatList
        ref={listRef}
        data={ALL_UMRAH_DUAS}
        keyExtractor={item => item.id}
        renderItem={renderItem}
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
        style={styles.pager}
      />

      {/* Footer Pagination Dots + Swipe Hint */}
      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {ALL_UMRAH_DUAS.map((dua, index) => {
            const isActive = index === activeIndex;
            return (
              <Pressable
                key={dua.id}
                onPress={() => handleDotPress(index)}
                hitSlop={6}
                style={[
                  styles.dot,
                  {
                    width: isActive ? wp(5.5) : wp(1.9),
                    backgroundColor: isActive
                      ? colors.primary
                      : colors.progressTrack,
                  },
                ]}
              />
            );
          })}
        </View>

        <AppText
          font="latoRegular"
          size={12}
          color={colors.textSecondary}
          align="center"
        >
          {t('duas.swipeHint')}
        </AppText>
      </View>

      {/* First-Time Swipe Awareness Guide Overlay */}
      <Modal
        visible={showSwipeGuide}
        transparent
        animationType="fade"
        onRequestClose={dismissSwipeGuide}
      >
        <View style={styles.guideBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={dismissSwipeGuide}
          />
          <View
            style={[
              styles.guideCard,
              SHADOWS.soft,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            {/* Animated Left <-> Right Swipe Illustration */}
            <View
              style={[
                styles.swipeStage,
                {
                  backgroundColor: colors.backgroundSubtle,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppIcon
                name="chevronLeft"
                color={colors.primary}
                size={wp(5)}
              />
              <Animated.View
                style={[
                  styles.swipeThumb,
                  {
                    backgroundColor: colors.goldBadgeBackground,
                    borderColor: colors.goldBadgeBorder,
                    transform: [{ translateX: handTranslateX }],
                  },
                ]}
              >
                <AppIcon
                  name="book"
                  color={colors.goldBadgeText}
                  size={wp(5.5)}
                />
              </Animated.View>
              <AppIcon
                name="chevronRight"
                color={colors.primary}
                size={wp(5)}
              />
            </View>

            <AppText
              font="display"
              size={25}
              color={colors.primary}
              align="center"
              style={styles.guideTitle}
            >
              {t('duas.guideTitle')}
            </AppText>

            <AppText
              font="latoRegular"
              size={13}
              color={colors.textSecondary}
              align="center"
              style={styles.guideSubtitle}
            >
              {t('duas.guideSubtitle')}
            </AppText>

            <Pressable
              onPress={dismissSwipeGuide}
              style={({ pressed }) => [
                styles.guideBtn,
                {
                  backgroundColor: isDark ? colors.primary : colors.primaryDark,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <AppText
                font="latoBold"
                size={14}
                color={colors.textOnPrimary}
              >
                {t('duas.gotIt')}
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
  header: {
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.4),
    gap: wp(3),
  },
  backBtn: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    gap: hp(0.45),
  },
  headerStepName: {
    lineHeight: RFValue(17),
  },
  countPill: {
    paddingHorizontal: wp(3.2),
    paddingVertical: hp(0.32),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  aaPill: {
    paddingHorizontal: wp(4),
    height: wp(10.5),
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pager: {
    flex: 1,
  },
  slide: {
    flex: 1,
    paddingHorizontal: wp(4),
  },
  cardScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: hp(1.5),
  },
  duaCard: {
    borderRadius: wp(5.5),
    borderWidth: 1,
    paddingHorizontal: wp(5.5),
    paddingVertical: hp(4),
    alignItems: 'center',
  },
  whenPill: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(0.65),
    borderRadius: RADIUS.pill,
    marginBottom: hp(2.4),
  },
  duaTitle: {
    lineHeight: RFValue(30),
    marginBottom: hp(2.4),
  },
  duaArabic: {
    marginBottom: hp(2.8),
  },
  duaTranslit: {
    fontStyle: 'italic',
    lineHeight: RFValue(21),
    marginBottom: hp(2.2),
  },
  duaMeaning: {
    lineHeight: RFValue(22),
  },
  footer: {
    paddingTop: hp(1),
    paddingBottom: hp(1.4),
    alignItems: 'center',
    gap: hp(1.2),
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(1.5),
  },
  dot: {
    height: wp(1.9),
    borderRadius: RADIUS.pill,
  },
  guideBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  guideCard: {
    width: '100%',
    borderRadius: wp(5.5),
    borderWidth: 1,
    paddingHorizontal: wp(5.5),
    paddingVertical: hp(3.2),
    alignItems: 'center',
  },
  swipeStage: {
    width: '100%',
    height: hp(12),
    borderRadius: wp(4),
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(6),
    marginBottom: hp(2.4),
  },
  swipeThumb: {
    width: wp(13),
    height: wp(13),
    borderRadius: wp(6.5),
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideTitle: {
    lineHeight: RFValue(30),
    marginBottom: hp(0.9),
  },
  guideSubtitle: {
    lineHeight: RFValue(19),
    marginBottom: hp(2.4),
  },
  guideBtn: {
    width: '100%',
    height: hp(5.4),
    minHeight: 46,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
