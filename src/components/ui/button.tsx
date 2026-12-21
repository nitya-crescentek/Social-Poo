import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  /** Shows a spinner and ignores presses, for while the action runs. */
  loading?: boolean;
  disabled?: boolean;
  /** primary: the one main action on a screen. secondary: everything else. */
  variant?: 'primary' | 'secondary';
  /** small: for headers and toolbars. */
  size?: 'regular' | 'small';
};

export function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'regular',
}: ButtonProps) {
  const primary = variant === 'primary';
  const small = size === 'small';

  return (
    <Pressable
      role="button"
      aria-label={title}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        primary ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={primary ? Colors.onAccent : Colors.text} />
      ) : (
        <Text style={[styles.label, small && styles.smallLabel, { color: primary ? Colors.onAccent : Colors.text }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 26,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    height: 38,
    borderRadius: 19,
    paddingHorizontal: 18,
    minWidth: 72,
  },
  primary: {
    backgroundColor: Colors.accent,
  },
  secondary: {
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
  },
  smallLabel: {
    fontSize: 15,
  },
});
