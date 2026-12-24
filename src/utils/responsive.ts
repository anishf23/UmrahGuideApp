import {
  Dimensions,
  PixelRatio,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native';

/**
 * Baseline design dimensions (standard mobile reference).
 */
export const STANDARD_SCREEN_HEIGHT = 680;
export const GUIDELINE_BASE_WIDTH = 375;
export const GUIDELINE_BASE_HEIGHT = 812;

const isIphoneX = (width: number, height: number): boolean => {
  return (
    Platform.OS === 'ios' &&
    !Platform.isPad &&
    !Platform.isTV &&
    (height === 780 ||
      width === 780 ||
      height === 812 ||
      width === 812 ||
      height === 844 ||
      width === 844 ||
      height === 852 ||
      width === 852 ||
      height === 896 ||
      width === 896 ||
      height === 926 ||
      width === 926 ||
      height === 932 ||
      width === 932 ||
      height === 956 ||
      width === 956)
  );
};

const getDeviceHeight = (width: number, height: number): number => {
  const standardLength = width > height ? width : height;
  const offset =
    width > height
      ? 0
      : Platform.OS === 'ios'
      ? 78
      : StatusBar.currentHeight ?? 0;

  if (isIphoneX(width, height)) {
    return standardLength - 78;
  }
  if (Platform.OS === 'android') {
    return standardLength - offset;
  }
  return standardLength;
};

/**
 * Width percentage helper (equivalent to react-native-responsive-screen's wp).
 * Accepts a number (0..100) or percentage string (e.g. '50%').
 */
export const wp = (widthPercent: number | string): number => {
  const screenWidth = Dimensions.get('window').width;
  const elemWidth =
    typeof widthPercent === 'number' ? widthPercent : parseFloat(widthPercent);
  return PixelRatio.roundToNearestPixel((screenWidth * elemWidth) / 100);
};

/**
 * Height percentage helper (equivalent to react-native-responsive-screen's hp).
 * Accepts a number (0..100) or percentage string (e.g. '20%').
 */
export const hp = (heightPercent: number | string): number => {
  const screenHeight = Dimensions.get('window').height;
  const elemHeight =
    typeof heightPercent === 'number'
      ? heightPercent
      : parseFloat(heightPercent);
  return PixelRatio.roundToNearestPixel((screenHeight * elemHeight) / 100);
};

/**
 * Dynamic font size helper (equivalent to react-native-responsive-fontsize's RFValue).
 * Scales proportionally to the device height against standardScreenHeight (default 680).
 */
export const RFValue = (
  fontSize: number,
  standardScreenHeight: number = STANDARD_SCREEN_HEIGHT,
): number => {
  const { width, height } = Dimensions.get('window');
  const deviceHeight = getDeviceHeight(width, height);
  const heightPercent = (fontSize * deviceHeight) / standardScreenHeight;
  return Math.round(PixelRatio.roundToNearestPixel(heightPercent));
};

/**
 * Dynamic font size as percentage of device height (equivalent to RFPercentage).
 */
export const RFPercentage = (percent: number): number => {
  const { width, height } = Dimensions.get('window');
  const deviceHeight = getDeviceHeight(width, height);
  const heightPercent = (percent * deviceHeight) / 100;
  return Math.round(PixelRatio.roundToNearestPixel(heightPercent));
};

/**
 * Proportional horizontal scale based on 375pt guideline width.
 */
export const scale = (size: number): number => {
  const screenWidth = Dimensions.get('window').width;
  return PixelRatio.roundToNearestPixel(
    (screenWidth / GUIDELINE_BASE_WIDTH) * size,
  );
};

/**
 * Moderate scale for subtle padding, icon, and radius scaling across tablets/phones.
 */
export const moderateScale = (size: number, factor = 0.5): number => {
  return Math.round(size + (scale(size) - size) * factor);
};

/**
 * Reactive hook for dynamic orientation / window resize updates.
 */
export const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  const deviceHeight = getDeviceHeight(width, height);

  return {
    width,
    height,
    isLandscape: width > height,
    isSmallDevice: width < 360 || height < 680,
    isTablet: Math.min(width, height) >= 600,
    wp: (widthPercent: number | string): number => {
      const elemWidth =
        typeof widthPercent === 'number'
          ? widthPercent
          : parseFloat(widthPercent);
      return PixelRatio.roundToNearestPixel((width * elemWidth) / 100);
    },
    hp: (heightPercent: number | string): number => {
      const elemHeight =
        typeof heightPercent === 'number'
          ? heightPercent
          : parseFloat(heightPercent);
      return PixelRatio.roundToNearestPixel((height * elemHeight) / 100);
    },
    RFValue: (
      fontSize: number,
      standardScreenHeight: number = STANDARD_SCREEN_HEIGHT,
    ): number => {
      const heightPercent = (fontSize * deviceHeight) / standardScreenHeight;
      return Math.round(PixelRatio.roundToNearestPixel(heightPercent));
    },
    RFPercentage: (percent: number): number => {
      const heightPercent = (percent * deviceHeight) / 100;
      return Math.round(PixelRatio.roundToNearestPixel(heightPercent));
    },
  };
};
