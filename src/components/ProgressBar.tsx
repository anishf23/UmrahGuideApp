import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { RADIUS } from '../constants/layout';
import { useTheme } from '../context/ThemeContext';
import { hp, wp } from '../utils/responsive';

export interface ProgressBarProps {
  /** Duration in ms when animating automatically from startProgress to endProgress. */
  duration?: number;
  /** Starting progress ratio (0..1). */
  startProgress?: number;
  /** Target progress ratio (0..1). */
  endProgress?: number;
  /** Optional callback fired once animation completes. */
  onComplete?: () => void;
  /** Custom bar width. Defaults to wp(34). */
  width?: number;
  /** Custom bar height. Defaults to Math.max(4, hp(0.65)). */
  height?: number;
  style?: StyleProp<ViewStyle>;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  duration = 2600,
  startProgress = 0.08,
  endProgress = 1,
  onComplete,
  width = wp(34),
  height = Math.max(4, hp(0.65)),
  style,
}) => {
  const { colors } = useTheme();
  const progress = useRef(new Animated.Value(startProgress)).current;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    progress.setValue(startProgress);
    const animation = Animated.timing(progress, {
      toValue: endProgress,
      duration,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished && onCompleteRef.current) {
        onCompleteRef.current();
      }
    });

    return () => {
      animation.stop();
    };
  }, [duration, endProgress, progress, startProgress]);

  const animatedWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={[
        styles.track,
        {
          width,
          height,
          backgroundColor: colors.progressTrack,
        },
        style,
      ]}
      accessibilityRole="progressbar"
    >
      <Animated.View
        style={[
          styles.fill,
          {
            width: animatedWidth,
            backgroundColor: colors.progressFill,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
});
