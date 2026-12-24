import React from 'react';
import { StyleSheet, View } from 'react-native';

export type OnboardingIconName =
  | 'timer'
  | 'book'
  | 'repeat'
  | 'globe'
  | 'reading'
  | 'steps'
  | 'rounds'
  | 'prayer'
  | 'checklist';

interface OnboardingIconProps {
  name: OnboardingIconName;
  color: string;
  size?: number;
}

/**
 * Lightweight, zero-dependency geometric line icons matching the emerald
 * outline style shown in the onboarding design reference.
 */
export const OnboardingIcon: React.FC<OnboardingIconProps> = ({
  name,
  color,
  size = 20,
}) => {
  const stroke = Math.max(1.5, Math.round(size * 0.085 * 10) / 10);

  switch (name) {
    case 'timer':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.timerCrown,
              {
                width: size * 0.34,
                height: stroke,
                backgroundColor: color,
              },
            ]}
          />
          <View
            style={[
              styles.timerStem,
              {
                width: stroke,
                height: size * 0.14,
                backgroundColor: color,
                top: stroke * 0.5,
              },
            ]}
          />
          <View
            style={[
              styles.circle,
              styles.center,
              {
                width: size * 0.8,
                height: size * 0.8,
                borderRadius: size * 0.4,
                borderWidth: stroke,
                borderColor: color,
                marginTop: size * 0.14,
              },
            ]}
          >
            <View
              style={[
                styles.absolute,
                {
                  width: stroke,
                  height: size * 0.24,
                  backgroundColor: color,
                  borderRadius: stroke,
                  top: size * 0.14,
                },
              ]}
            />
            <View
              style={[
                styles.absolute,
                {
                  width: size * 0.2,
                  height: stroke,
                  backgroundColor: color,
                  borderRadius: stroke,
                  left: size * 0.35,
                  top: size * 0.35,
                },
              ]}
            />
          </View>
        </View>
      );

    case 'book':
      return (
        <View
          style={[
            styles.rowCenter,
            { width: size, height: size * 0.78 },
          ]}
        >
          <View
            style={{
              width: size * 0.46,
              height: size * 0.68,
              borderWidth: stroke,
              borderColor: color,
              borderTopLeftRadius: size * 0.12,
              borderBottomLeftRadius: size * 0.08,
              borderRightWidth: stroke * 0.5,
            }}
          />
          <View
            style={{
              width: size * 0.46,
              height: size * 0.68,
              borderWidth: stroke,
              borderColor: color,
              borderTopRightRadius: size * 0.12,
              borderBottomRightRadius: size * 0.08,
              borderLeftWidth: stroke * 0.5,
            }}
          />
        </View>
      );

    case 'repeat':
    case 'rounds':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.transparentBottom,
              {
                width: size * 0.8,
                height: size * 0.52,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.26,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.transparentTop,
              {
                width: size * 0.8,
                height: size * 0.52,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.26,
                bottom: size * 0.18,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.2,
                height: size * 0.2,
                borderTopWidth: stroke,
                borderRightWidth: stroke,
                borderColor: color,
                right: size * 0.05,
                top: size * 0.25,
                transform: [{ rotate: '45deg' }],
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.2,
                height: size * 0.2,
                borderBottomWidth: stroke,
                borderLeftWidth: stroke,
                borderColor: color,
                left: size * 0.05,
                bottom: size * 0.25,
                transform: [{ rotate: '45deg' }],
              },
            ]}
          />
        </View>
      );

    case 'globe':
      return (
        <View
          style={[
            styles.circle,
            styles.center,
            {
              width: size * 0.84,
              height: size * 0.84,
              borderRadius: size * 0.42,
              borderWidth: stroke,
              borderColor: color,
            },
          ]}
        >
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.36,
                height: size * 0.8,
                borderRadius: size * 0.2,
                borderWidth: stroke * 0.85,
                borderColor: color,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.78,
                height: stroke * 0.9,
                backgroundColor: color,
              },
            ]}
          />
        </View>
      );

    case 'reading':
      return (
        <View
          style={[
            styles.colSpaceBetween,
            {
              width: size * 0.82,
              height: size * 0.68,
              paddingVertical: size * 0.06,
            },
          ]}
        >
          <View
            style={[
              styles.lineFull,
              {
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
              },
            ]}
          />
          <View
            style={[
              styles.lineMedium,
              {
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
              },
            ]}
          />
          <View
            style={[
              styles.lineShort,
              {
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
              },
            ]}
          />
        </View>
      );

    case 'steps':
      return (
        <View
          style={[
            styles.colSpaceBetween,
            { width: size * 0.82, height: size * 0.7 },
          ]}
        >
          <View style={styles.stepRow}>
            <View
              style={[
                styles.dot,
                {
                  width: size * 0.16,
                  height: size * 0.16,
                  borderRadius: size * 0.08,
                  backgroundColor: color,
                },
              ]}
            />
            <View
              style={{
                width: size * 0.56,
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
              }}
            />
          </View>
          <View style={styles.stepRow}>
            <View
              style={[
                styles.dot,
                {
                  width: size * 0.16,
                  height: size * 0.16,
                  borderRadius: size * 0.08,
                  backgroundColor: color,
                },
              ]}
            />
            <View
              style={{
                width: size * 0.56,
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
              }}
            />
          </View>
          <View style={styles.stepRow}>
            <View
              style={[
                styles.dot,
                {
                  width: size * 0.16,
                  height: size * 0.16,
                  borderRadius: size * 0.08,
                  borderWidth: stroke * 0.9,
                  borderColor: color,
                },
              ]}
            />
            <View
              style={{
                width: size * 0.44,
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
              }}
            />
          </View>
        </View>
      );

    case 'prayer':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.transparentRight,
              {
                width: size * 0.76,
                height: size * 0.76,
                borderRadius: size * 0.38,
                borderWidth: stroke * 1.15,
                borderColor: color,
                transform: [{ rotate: '-35deg' }],
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.18,
                height: size * 0.18,
                borderRadius: size * 0.09,
                backgroundColor: color,
                top: size * 0.2,
                right: size * 0.18,
              },
            ]}
          />
        </View>
      );

    case 'checklist':
      return (
        <View
          style={[
            styles.center,
            {
              width: size * 0.82,
              height: size * 0.82,
              borderRadius: size * 0.18,
              borderWidth: stroke,
              borderColor: color,
            },
          ]}
        >
          <View
            style={{
              width: size * 0.38,
              height: size * 0.22,
              borderLeftWidth: stroke * 1.1,
              borderBottomWidth: stroke * 1.1,
              borderColor: color,
              marginTop: -size * 0.06,
              transform: [{ rotate: '-45deg' }],
            }}
          />
        </View>
      );
  }
};

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colSpaceBetween: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  circle: {
    overflow: 'visible',
  },
  dot: {
    overflow: 'hidden',
  },
  timerCrown: {
    position: 'absolute',
    top: 0,
    borderRadius: 2,
  },
  transparentBottom: {
    borderBottomColor: 'transparent',
  },
  transparentTop: {
    borderTopColor: 'transparent',
  },
  transparentRight: {
    borderRightColor: 'transparent',
  },
  lineFull: {
    width: '100%',
  },
  lineMedium: {
    width: '82%',
  },
  lineShort: {
    width: '62%',
  },
  timerStem: {
    position: 'absolute',
  },
  absolute: {
    position: 'absolute',
  },
});
