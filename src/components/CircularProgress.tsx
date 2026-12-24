import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';

interface CircularProgressProps {
  /** Outer diameter in px. */
  size: number;
  /** Ring stroke thickness in px. */
  strokeWidth: number;
  /** Current progress (0..total). */
  current: number;
  /** Total steps (default 9). */
  total: number;
  /** Active arc color. */
  activeColor: string;
  /** Background track color. */
  trackColor: string;
  /** Inner surface background matching card surface. */
  innerBackgroundColor: string;
  /** Label colors. */
  textColor: string;
  mutedTextColor: string;
}

/**
 * Pure React Native circular progress ring using clipped rotated semicircles.
 * Zero external dependencies (no react-native-svg needed).
 */
export const CircularProgress: React.FC<CircularProgressProps> = ({
  size,
  strokeWidth,
  current,
  total,
  activeColor,
  trackColor,
  innerBackgroundColor,
  textColor,
  mutedTextColor,
}) => {
  const ratio = Math.min(1, Math.max(0, total > 0 ? current / total : 0));
  const degrees = ratio * 360;
  const isFull = degrees >= 360;
  const rightRotation = Math.min(degrees, 180) - 135;
  const leftRotation = Math.max(degrees - 180, 0) - 135;
  const innerSize = size - strokeWidth * 2;
  const radius = size / 2;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: radius,
          borderWidth: strokeWidth,
          borderColor: isFull ? activeColor : trackColor,
        },
      ]}
    >
      {/* Right half arc (0 - 180 deg) */}
      {!isFull && degrees > 0 ? (
        <View
          style={[
            styles.halfClipRight,
            {
              width: radius,
              height: size,
              left: radius - strokeWidth,
              top: -strokeWidth,
            },
          ]}
        >
          <View
            style={[
              styles.halfCircle,
              {
                width: size,
                height: size,
                borderRadius: radius,
                borderWidth: strokeWidth,
                left: -radius,
                borderTopColor: activeColor,
                borderRightColor: activeColor,
                borderBottomColor: 'transparent',
                borderLeftColor: 'transparent',
                transform: [{ rotate: `${rightRotation}deg` }],
              },
            ]}
          />
        </View>
      ) : null}

      {/* Left half arc (180 - 360 deg) */}
      {!isFull && degrees > 180 ? (
        <View
          style={[
            styles.halfClipLeft,
            { width: radius, height: size, left: -strokeWidth, top: -strokeWidth },
          ]}
        >
          <View
            style={[
              styles.halfCircle,
              {
                width: size,
                height: size,
                borderRadius: radius,
                borderWidth: strokeWidth,
                left: 0,
                borderTopColor: activeColor,
                borderRightColor: activeColor,
                borderBottomColor: 'transparent',
                borderLeftColor: 'transparent',
                transform: [{ rotate: `${leftRotation + 180}deg` }],
              },
            ]}
          />
        </View>
      ) : null}

      {/* Center readout */}
      <View
        style={[
          styles.innerCircle,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: innerBackgroundColor,
          },
        ]}
      >
        <View style={styles.labelRow}>
          <AppText
            font="display"
            size={18}
            color={textColor}
            style={styles.currentText}
          >
            {current}
          </AppText>
          <AppText
            font="latoMedium"
            size={11}
            color={mutedTextColor}
            style={styles.totalText}
          >
            {`/${total}`}
          </AppText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halfClipRight: {
    position: 'absolute',
    top: -1,
    overflow: 'hidden',
  },
  halfClipLeft: {
    position: 'absolute',
    top: -1,
    overflow: 'hidden',
  },
  halfCircle: {
    position: 'absolute',
    top: 0,
  },
  innerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currentText: {
    includeFontPadding: false,
  },
  totalText: {
    includeFontPadding: false,
    marginLeft: 1,
  },
});
