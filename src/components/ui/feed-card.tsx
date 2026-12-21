import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, Spacing } from '@/constants/theme';
import { formatFullDate, formatPostTime } from '@/lib/format';
import type { PostView, PublicUser } from '@/types/api';

const AVATAR_SIZE = 40;

/**
 * A post in the Feed: who wrote it, how long ago, and what it says. Pass
 * `author` to show a fresher copy of the author than the one the post was
 * loaded with, such as the logged-in user right after editing their profile.
 */
export function FeedCard({ post, author = post.author }: { post: PostView; author?: PublicUser }) {
  return (
    <View style={styles.card}>
      <Avatar name={author.displayName} />
      <View style={styles.body}>
        <View style={styles.meta}>
          <Text style={styles.name} numberOfLines={1}>
            {author.displayName}
          </Text>
          <Text style={styles.time} aria-label={formatFullDate(post.createdAt)}>
            {formatPostTime(post.createdAt)}
          </Text>
        </View>
        <Text style={styles.handle} numberOfLines={1}>
          @{author.username}
        </Text>
        <Text style={styles.text} selectable>
          {post.text}
        </Text>
      </View>
    </View>
  );
}

/** Spacing between cards in a list. */
export function FeedCardGap() {
  return <View style={styles.gap} />;
}

/** The first letter of the name in a circle. Decorative: the name is read out next to it. */
function Avatar({ name }: { name: string }) {
  // Array.from splits by character rather than UTF-16 unit, so a name that
  // starts with an emoji or an accented letter keeps it whole.
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? '?';
  return (
    <View style={styles.avatar} aria-hidden importantForAccessibility="no-hide-descendants">
      <Text style={styles.initial}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    backgroundColor: Colors.backgroundElement,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundSelected,
  },
  initial: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: Colors.text,
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  name: {
    flexShrink: 1,
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: Colors.text,
  },
  time: {
    marginLeft: 'auto',
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  handle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  text: {
    marginTop: Spacing.two,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.text,
  },
  gap: {
    height: Spacing.two,
  },
});
