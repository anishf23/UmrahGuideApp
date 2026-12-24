import React from 'react';
import { StyleSheet, View } from 'react-native';

export type AppIconName =
  | 'home'
  | 'book'
  | 'repeat'
  | 'history'
  | 'settings'
  | 'chevronRight'
  | 'chevronLeft'
  | 'checkCircle'
  | 'play'
  | 'camera'
  | 'gallery'
  | 'close'
  | 'download';

interface AppIconProps {
  name: AppIconName;
  color: string;
  size?: number;
  filled?: boolean;
}

/**
 * Clean, zero-dependency geometric icons for Bottom Tab Bar, Home cards,
 * and navigation rows. Scales dynamically with `size`.
 */
export const AppIcon: React.FC<AppIconProps> = ({
  name,
  color,
  size = 22,
  filled = false,
}) => {
  const stroke = Math.max(1.5, Math.round(size * 0.085 * 10) / 10);

  switch (name) {
    case 'home':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.homeRoof,
              {
                width: size * 0.54,
                height: size * 0.54,
                borderTopWidth: stroke * 1.15,
                borderLeftWidth: stroke * 1.15,
                borderColor: color,
                backgroundColor: filled ? color : 'transparent',
                top: size * 0.14,
              },
            ]}
          />
          <View
            style={[
              styles.homeBody,
              {
                width: size * 0.66,
                height: size * 0.44,
                borderWidth: stroke,
                borderTopWidth: filled ? 0 : stroke * 0.6,
                borderColor: color,
                backgroundColor: filled ? color : 'transparent',
                bottom: size * 0.1,
                borderBottomLeftRadius: size * 0.1,
                borderBottomRightRadius: size * 0.1,
              },
            ]}
          >
            {filled ? (
              <View
                style={[
                  styles.homeDoorCutout,
                  {
                    width: size * 0.2,
                    height: size * 0.24,
                    borderTopLeftRadius: size * 0.06,
                    borderTopRightRadius: size * 0.06,
                  },
                ]}
              />
            ) : null}
          </View>
        </View>
      );

    case 'book':
      return (
        <View style={[styles.rowCenter, { width: size, height: size * 0.8 }]}>
          <View
            style={{
              width: size * 0.44,
              height: size * 0.66,
              borderWidth: stroke,
              borderColor: color,
              borderTopLeftRadius: size * 0.12,
              borderBottomLeftRadius: size * 0.08,
              borderRightWidth: stroke * 0.55,
            }}
          />
          <View
            style={{
              width: size * 0.44,
              height: size * 0.66,
              borderWidth: stroke,
              borderColor: color,
              borderTopRightRadius: size * 0.12,
              borderBottomRightRadius: size * 0.08,
              borderLeftWidth: stroke * 0.55,
            }}
          />
        </View>
      );

    case 'repeat':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.transparentBottom,
              {
                width: size * 0.78,
                height: size * 0.5,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.25,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.transparentTop,
              {
                width: size * 0.78,
                height: size * 0.5,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.25,
                bottom: size * 0.18,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.arrowUpRight,
              {
                width: size * 0.19,
                height: size * 0.19,
                borderTopWidth: stroke,
                borderRightWidth: stroke,
                borderColor: color,
                right: size * 0.05,
                top: size * 0.25,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.arrowUpRight,
              {
                width: size * 0.19,
                height: size * 0.19,
                borderBottomWidth: stroke,
                borderLeftWidth: stroke,
                borderColor: color,
                left: size * 0.05,
                bottom: size * 0.25,
              },
            ]}
          />
        </View>
      );

    case 'history':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.center,
              styles.transparentLeft,
              {
                width: size * 0.82,
                height: size * 0.82,
                borderRadius: size * 0.41,
                borderWidth: stroke,
                borderColor: color,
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
                  top: size * 0.16,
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
                  left: size * 0.36,
                  top: size * 0.36,
                },
              ]}
            />
          </View>
          <View
            style={[
              styles.absolute,
              styles.historyArrow,
              {
                width: size * 0.22,
                height: size * 0.22,
                borderLeftWidth: stroke,
                borderBottomWidth: stroke,
                borderColor: color,
                left: size * 0.04,
                top: size * 0.22,
              },
            ]}
          />
        </View>
      );

    case 'settings':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.22,
                height: size * 0.88,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.07,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.gearCross,
              {
                width: size * 0.22,
                height: size * 0.88,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.07,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.gearDiagA,
              {
                width: size * 0.22,
                height: size * 0.88,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.07,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.gearDiagB,
              {
                width: size * 0.22,
                height: size * 0.88,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.07,
              },
            ]}
          />
          <View
            style={[
              styles.center,
              {
                width: size * 0.62,
                height: size * 0.62,
                borderRadius: size * 0.31,
                backgroundColor: color,
              },
            ]}
          >
            <View
              style={[
                styles.gearHole,
                {
                  width: size * 0.28,
                  height: size * 0.28,
                  borderRadius: size * 0.14,
                },
              ]}
            />
          </View>
        </View>
      );

    case 'chevronRight':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.chevronRight,
              {
                width: size * 0.42,
                height: size * 0.42,
                borderTopWidth: stroke * 1.15,
                borderRightWidth: stroke * 1.15,
                borderColor: color,
              },
            ]}
          />
        </View>
      );

    case 'chevronLeft':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.chevronLeft,
              {
                width: size * 0.42,
                height: size * 0.42,
                borderBottomWidth: stroke * 1.15,
                borderLeftWidth: stroke * 1.15,
                borderColor: color,
              },
            ]}
          />
        </View>
      );

    case 'checkCircle':
      return (
        <View
          style={[
            styles.center,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: stroke,
              borderColor: color,
            },
          ]}
        >
          <View
            style={[
              styles.checkMark,
              {
                width: size * 0.44,
                height: size * 0.24,
                borderLeftWidth: stroke * 1.05,
                borderBottomWidth: stroke * 1.05,
                borderColor: color,
                marginTop: -size * 0.06,
              },
            ]}
          />
        </View>
      );

    case 'play':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.playTriangle,
              {
                borderTopWidth: size * 0.34,
                borderBottomWidth: size * 0.34,
                borderLeftWidth: size * 0.52,
                borderLeftColor: color,
                marginLeft: size * 0.1,
              },
            ]}
          />
        </View>
      );

    case 'camera':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          {/* Top viewfinder bump */}
          <View
            style={[
              styles.cameraBump,
              {
                width: size * 0.34,
                height: size * 0.15,
                borderTopWidth: stroke,
                borderLeftWidth: stroke,
                borderRightWidth: stroke,
                borderColor: color,
                borderTopLeftRadius: size * 0.08,
                borderTopRightRadius: size * 0.08,
                top: size * 0.14,
              },
            ]}
          />
          {/* Main camera body */}
          <View
            style={[
              styles.center,
              styles.cameraBody,
              {
                width: size * 0.88,
                height: size * 0.62,
                borderWidth: stroke,
                borderColor: color,
                borderRadius: size * 0.15,
                marginTop: size * 0.14,
              },
            ]}
          >
            {/* Lens circle */}
            <View
              style={{
                width: size * 0.34,
                height: size * 0.34,
                borderRadius: size * 0.17,
                borderWidth: stroke,
                borderColor: color,
              }}
            />
          </View>
        </View>
      );

    case 'gallery':
      return (
        <View
          style={[
            styles.galleryFrame,
            {
              width: size * 0.86,
              height: size * 0.74,
              borderWidth: stroke,
              borderColor: color,
              borderRadius: size * 0.14,
            },
          ]}
        >
          {/* Sun dot */}
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.16,
                height: size * 0.16,
                borderRadius: size * 0.08,
                backgroundColor: color,
                top: size * 0.14,
                left: size * 0.16,
              },
            ]}
          />
          {/* Mountain peaks */}
          <View
            style={[
              styles.absolute,
              styles.mountainPeak,
              {
                width: size * 0.38,
                height: size * 0.38,
                backgroundColor: color,
                bottom: -size * 0.18,
                right: size * 0.08,
                borderRadius: size * 0.05,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.mountainPeak,
              {
                width: size * 0.28,
                height: size * 0.28,
                backgroundColor: color,
                bottom: -size * 0.16,
                left: size * 0.1,
                borderRadius: size * 0.04,
              },
            ]}
          />
        </View>
      );

    case 'close':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.absolute,
              styles.closeBarA,
              {
                width: size * 0.68,
                height: stroke * 1.15,
                backgroundColor: color,
                borderRadius: stroke,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              styles.closeBarB,
              {
                width: size * 0.68,
                height: stroke * 1.15,
                backgroundColor: color,
                borderRadius: stroke,
              },
            ]}
          />
        </View>
      );

    case 'download':
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.absolute,
              {
                width: stroke,
                height: size * 0.48,
                backgroundColor: color,
                borderRadius: stroke,
                top: size * 0.12,
              },
            ]}
          />
          <View
            style={[
              styles.downloadArrow,
              {
                width: size * 0.34,
                height: size * 0.34,
                borderBottomWidth: stroke,
                borderRightWidth: stroke,
                borderColor: color,
                top: size * 0.28,
              },
            ]}
          />
          <View
            style={[
              styles.absolute,
              {
                width: size * 0.78,
                height: size * 0.22,
                borderBottomWidth: stroke,
                borderLeftWidth: stroke,
                borderRightWidth: stroke,
                borderColor: color,
                borderBottomLeftRadius: size * 0.08,
                borderBottomRightRadius: size * 0.08,
                bottom: size * 0.1,
              },
            ]}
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
  absolute: {
    position: 'absolute',
  },
  homeRoof: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
    borderRadius: 1,
  },
  homeBody: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  homeDoorCutout: {
    backgroundColor: '#FFFFFF',
  },
  transparentBottom: {
    borderBottomColor: 'transparent',
  },
  transparentTop: {
    borderTopColor: 'transparent',
  },
  transparentLeft: {
    borderLeftColor: 'transparent',
  },
  arrowUpRight: {
    transform: [{ rotate: '45deg' }],
  },
  historyArrow: {
    transform: [{ rotate: '-10deg' }],
  },
  gearCross: {
    transform: [{ rotate: '90deg' }],
  },
  gearDiagA: {
    transform: [{ rotate: '45deg' }],
  },
  gearDiagB: {
    transform: [{ rotate: '-45deg' }],
  },
  gearHole: {
    backgroundColor: '#FFFFFF',
  },
  chevronRight: {
    transform: [{ rotate: '45deg' }],
    marginRight: 3,
  },
  chevronLeft: {
    transform: [{ rotate: '45deg' }],
    marginLeft: 3,
  },
  checkMark: {
    transform: [{ rotate: '-45deg' }],
  },
  playTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  cameraBump: {
    position: 'absolute',
  },
  cameraBody: {
    overflow: 'hidden',
  },
  galleryFrame: {
    overflow: 'hidden',
  },
  mountainPeak: {
    transform: [{ rotate: '45deg' }],
  },
  closeBarA: {
    transform: [{ rotate: '45deg' }],
  },
  closeBarB: {
    transform: [{ rotate: '-45deg' }],
  },
  downloadArrow: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
});
