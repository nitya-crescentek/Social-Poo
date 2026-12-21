import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { PostItem, PostSeparator } from '@/components/post-item';
import { Button } from '@/components/ui/button';
import { Colors, FontFamily, Spacing } from '@/constants/theme';
import { useUserPosts } from '@/hooks/use-user-posts';
import type { PublicUser } from '@/types/api';

/** The profile's "My feed" tab: an Add post button, then the user's posts, newest first. */
export function MyFeedTab({ user, bottomInset }: { user: PublicUser; bottomInset: number }) {
  const { posts, status, error, refreshing, loadingMore, refresh, retry, loadMore } = useUserPosts(user.username);

  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => post.id}
      // Every post here is the user's own, so show their current name, even
      // on posts loaded before an edit.
      renderItem={({ item }) => <PostItem post={item} author={user} />}
      ItemSeparatorComponent={PostSeparator}
      ListHeaderComponent={
        <View style={styles.actions}>
          <Button title="Add post" onPress={() => router.push('/compose')} />
        </View>
      }
      ListEmptyComponent={
        status === 'loading' ? (
          <ActivityIndicator color={Colors.textSecondary} style={styles.spinner} />
        ) : status === 'error' ? (
          <View style={styles.message}>
            <Text style={styles.messageTitle}>{error}</Text>
            <View style={styles.retry}>
              <Button title="Try again" variant="secondary" size="small" onPress={retry} />
            </View>
          </View>
        ) : (
          <View style={styles.message}>
            <Text style={styles.messageTitle}>No posts yet</Text>
            <Text style={styles.messageBody}>Your posts will show up here, newest first.</Text>
          </View>
        )
      }
      ListFooterComponent={
        loadingMore ? <ActivityIndicator color={Colors.textSecondary} style={styles.spinner} /> : undefined
      }
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={Colors.accent}
          colors={[Colors.onAccent]}
          progressBackgroundColor={Colors.accent}
        />
      }
      style={styles.list}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
  },
  actions: {
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
  },
  spinner: {
    marginTop: Spacing.five,
  },
  message: {
    marginTop: Spacing.five,
    gap: Spacing.one,
  },
  messageTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    lineHeight: 24,
    color: Colors.text,
  },
  messageBody: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  retry: {
    marginTop: Spacing.three,
    alignItems: 'flex-start',
  },
});
