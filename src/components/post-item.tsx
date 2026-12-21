import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, Spacing } from '@/constants/theme';
import { formatFullDate, formatPostTime } from '@/lib/format';
import type { PostView, PublicUser } from '@/types/api';

/**
 * One post. Pass `author` to show a fresher copy of the author than the one
 * the post was loaded with, such as the logged-in user right after editing.
 */
export function PostItem({ post, author = post.author }: { post: PostView; author?: PublicUser }) {
  return (
    <View style={styles.item}>
      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={1}>
          {author.displayName}
        </Text>
        <Text style={styles.handle} numberOfLines={1}>
          @{author.username}
        </Text>
        <Text style={styles.time} aria-label={formatFullDate(post.createdAt)}>
          {formatPostTime(post.createdAt)}
        </Text>
      </View>
      <Text style={styles.text} selectable>
        {post.text}
      </Text>
    </View>
  );
}

export function PostSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  item: {
    paddingVertical: Spacing.three,
    gap: Spacing.one,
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
    color: Colors.text,
  },
  handle: {
    flexShrink: 1,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  time: {
    marginLeft: 'auto',
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  text: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    lineHeight: 25,
    color: Colors.text,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.backgroundSelected,
  },
});
