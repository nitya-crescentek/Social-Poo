import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

const BLINK_MS = 530; // the usual text-cursor blink rate

/**
 * A blinking text cursor, to place at the end of a line of text (inside the
 * <Text>). Stays solid when the system's "reduce motion" setting is on.
 */
export function Caret({ fontSize }: { fontSize: number }) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      opacity.set(1);
      return;
    }
    opacity.set(
      withRepeat(
        withSequence(
          withDelay(BLINK_MS, withTiming(0, { duration: 0 })),
          withDelay(BLINK_MS, withTiming(1, { duration: 0 })),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(opacity);
  }, [opacity, reduceMotion]);

  const blink = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.caret,
        {
          width: Math.max(3, Math.round(fontSize * 0.09)),
          height: Math.round(fontSize * 0.78),
          marginLeft: Math.round(fontSize * 0.08),
        },
        blink,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  caret: {
    backgroundColor: Colors.accent,
    borderRadius: 1,
  },
});
