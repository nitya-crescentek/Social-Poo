import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, Spacing } from '@/constants/theme';
import type { PublicUser } from '@/types/api';

/** Name, @handle and bio at the top of a profile. */
export function ProfileHeader({ user }: { user: PublicUser }) {
  return (
    <View style={styles.header}>
      <Text role="heading" style={styles.name}>
        {user.displayName}
      </Text>
      <Text style={styles.handle}>@{user.username}</Text>
      {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.one,
    paddingBottom: Spacing.four,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: Colors.text,
  },
  handle: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  bio: {
    marginTop: Spacing.two,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.text,
  },
});
