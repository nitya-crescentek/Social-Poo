import '@/global.css';

import { Platform } from 'react-native';

// The app is dark only (app.json sets userInterfaceStyle to "dark").
//
// Ink and paper: a blue-black background with warm off-white text. Highlighter
// yellow is kept for what should catch the eye on a screen: the text cursor,
// the main action, and selected text.
export const Colors = {
  /** Ink. Screen background. */
  background: '#121219',
  /** Raised surfaces: text fields, tab indicator. */
  backgroundElement: '#1C1C26',
  backgroundSelected: '#272734',
  /** Field outlines. 3:1 against the background, so fields stay visible. */
  border: '#63637A',
  /** Paper. Primary text. */
  text: '#F2F0EA',
  textSecondary: '#9A99A8',
  /** Highlighter. The single accent. */
  accent: '#FFD447',
  /** Text and icons placed on the accent. */
  onAccent: '#121219',
  danger: '#FF8A80',
} as const;

export type ThemeColor = keyof typeof Colors;

/**
 * Schibsted Grotesk, loaded in src/app/_layout.tsx. Android treats each weight
 * as its own family, so choose a weight by fontFamily rather than fontWeight.
 */
export const FontFamily = {
  regular: 'SchibstedGrotesk_400Regular',
  medium: 'SchibstedGrotesk_500Medium',
  semibold: 'SchibstedGrotesk_600SemiBold',
  bold: 'SchibstedGrotesk_700Bold',
} as const;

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
