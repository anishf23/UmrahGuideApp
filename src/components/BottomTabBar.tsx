import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { NestedTranslationKey } from '../i18n';
import { hp, RFValue, wp } from '../utils/responsive';
import { AppIcon, AppIconName } from './AppIcon';
import { AppText } from './AppText';

export type TabKey = 'home' | 'guide' | 'counter' | 'history' | 'settings';

interface TabConfig {
  key: TabKey;
  labelKey: NestedTranslationKey;
  icon: AppIconName;
}

const TABS: readonly TabConfig[] = [
  { key: 'home', labelKey: 'tabs.home', icon: 'home' },
  { key: 'guide', labelKey: 'tabs.guide', icon: 'book' },
  { key: 'counter', labelKey: 'tabs.counter', icon: 'repeat' },
  { key: 'history', labelKey: 'tabs.history', icon: 'history' },
  { key: 'settings', labelKey: 'tabs.settings', icon: 'settings' },
] as const;

interface BottomTabBarProps {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabPress,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, isRTL } = useLanguage();

  return (
    <View
      style={[
        styles.bar,
        isRTL ? styles.rowReverse : styles.row,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, hp(1)),
        },
      ]}
    >
      {TABS.map(tab => {
        const isActive = tab.key === activeTab;
        const tintColor = isActive ? colors.primary : colors.textSecondary;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            style={({ pressed }) => [
              styles.tabItem,
              pressed ? styles.pressed : null,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View style={styles.iconWrap}>
              <AppIcon
                name={tab.icon}
                color={tintColor}
                size={wp(5.5)}
                filled={isActive && tab.key === 'home'}
              />
            </View>
            <AppText
              font={isActive ? 'latoBold' : 'latoMedium'}
              size={10.5}
              color={tintColor}
              numberOfLines={1}
              style={styles.label}
            >
              {t(tab.labelKey)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    paddingTop: hp(1.1),
    paddingHorizontal: wp(1.5),
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  row: {
    flexDirection: 'row',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(0.35),
  },
  pressed: {
    opacity: 0.72,
  },
  iconWrap: {
    height: wp(6.2),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(0.35),
  },
  label: {
    lineHeight: RFValue(14),
  },
});
