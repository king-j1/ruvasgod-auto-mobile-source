/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#29251F',
    background: '#F7F4ED',
    backgroundElement: '#EEE9DF',
    backgroundSelected: '#E9DDBF',
    textSecondary: '#716B61',
    white: '#FFFFFF',
    ink: '#29251F',
    gold: '#B88D43',
    goldLight: '#E4C98F',
    goldDark: '#8A672B',
    surface: '#F2EEE6',
    border: '#E7E1D5',
  },
  dark: {
    text: '#29251F',
    background: '#F7F4ED',
    backgroundElement: '#EEE9DF',
    backgroundSelected: '#E9DDBF',
    textSecondary: '#716B61',
    white: '#FFFFFF',
    ink: '#29251F',
    gold: '#B88D43',
    goldLight: '#E4C98F',
    goldDark: '#8A672B',
    surface: '#F2EEE6',
    border: '#E7E1D5',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
