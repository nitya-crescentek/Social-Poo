import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, Spacing } from '@/constants/theme';

// The profile at (app)/index. Typed routes don't always list a group's index as "/".
const HOME_HREF = '/' as Href;

/** Closes a modal screen. Opened directly from a link (web), goes home instead. */
export function closeModal() {
  if (router.canGoBack()) router.back();
  else router.replace(HOME_HREF);
}

/** Cancel on the left, an optional title in the middle, the screen's action on the right. */
export function ModalHeader({ title, action }: { title?: string; action: ReactNode }) {
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        <Pressable
          role="button"
          hitSlop={10}
          onPress={closeModal}
          style={({ pressed }) => pressed && styles.pressed}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
      </View>
      {title ? (
        <Text role="heading" style={styles.title}>
          {title}
        </Text>
      ) : null}
      <View style={[styles.side, styles.end]}>{action}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    gap: Spacing.two,
  },
  side: {
    flex: 1,
    alignItems: 'flex-start',
  },
  end: {
    alignItems: 'flex-end',
  },
  pressed: {
    opacity: 0.6,
  },
  cancel: {
    fontFamily: FontFamily.medium,
    fontSize: 17,
    color: Colors.text,
  },
  title: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: Colors.text,
  },
});
