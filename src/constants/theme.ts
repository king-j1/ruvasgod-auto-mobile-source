/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1B2432',
    background: '#FBF8F1',
    backgroundElement: '#EFE9DC',
    backgroundSelected: '#E9DDBF',
    textSecondary: '#6B7280',
    white: '#FFFFFF',
    ink: '#0F1B2D',
    gold: '#C9A227',
    goldLight: '#E4C98F',
    goldDark: '#8A672B',
    surface: '#F3EFE4',
    border: '#E7E0D0',
    navy: '#0F1B2D',
    navyLight: '#1C2C44',
    ivory: '#FBF8F1',
    charcoal: '#2E3440',
  },
  dark: {
    text: '#1B2432',
    background: '#FBF8F1',
    backgroundElement: '#EFE9DC',
    backgroundSelected: '#E9DDBF',
    textSecondary: '#6B7280',
    white: '#FFFFFF',
    ink: '#0F1B2D',
    gold: '#C9A227',
    goldLight: '#E4C98F',
    goldDark: '#8A672B',
    surface: '#F3EFE4',
    border: '#E7E0D0',
    navy: '#0F1B2D',
    navyLight: '#1C2C44',
    ivory: '#FBF8F1',
    charcoal: '#2E3440',
  },
} as const;

/** Premium brand palette — navy/gold/ivory — for dark surfaces and accents. */
export const BrandColors = {
  navy: '#0F1B2D',
  navyLight: '#1C2C44',
  navyDeep: '#0A1322',
  gold: '#C9A227',
  goldLight: '#E4C98F',
  goldDark: '#8A672B',
  ivory: '#FBF8F1',
  charcoal: '#2E3440',
} as const;

/** Automotive photography used for hero, welcome and login backgrounds. */
export const HeroImages = {
  hero: 'https://images.pexels.com/photos/94272/sports-car-pkw-auto-vehicle-94272.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  welcome: 'https://images.pexels.com/photos/16176576/pexels-photo-16176576.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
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
