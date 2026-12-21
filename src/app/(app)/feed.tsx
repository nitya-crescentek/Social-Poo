import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Platform, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { FeedCard, FeedCardGap } from '@/components/ui/feed-card';
import { BottomTabInset, Colors, FontFamily, Spacing } from '@/constants/theme';
import { useFeed } from '@/hooks/use-posts';
import { useSession } from '@/hooks/use-session';

// Everyone's posts, newest first. Pull to refresh; older posts load on scroll.
export default function FeedScreen() {
  const { session } = useSession();
  const insets = useSafeAreaInsets();
  const { posts, nextCursor, status, error, refreshing, loadingMore, refresh, retry, loadMore } = useFeed();

  // On web the tab bar floats over the top of the screen instead of sitting at the bottom.
  const paddingTop = Platform.OS === 'web' ? Spacing.six + Spacing.four : insets.top + Spacing.three;
  // Room for the bottom tab bar, so the last post isn't hidden behind it.
  const bottomInset = insets.bottom + BottomTabInset + Spacing.four;
  const me = session?.user;

  return (
    <View style={[styles.screen, { paddingTop }]}>
      <View style={styles.headerRule}>
        <View style={[styles.column, styles.header]}>
          <Text role="heading" style={styles.title}>
            Feed
          </Text>
          <Button title="New post" size="small" onPress={() => router.push('/compose')} />
        </View>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(post) => post.id}
        renderItem={({ item }) => (
          // Your own posts show your current name, even ones loaded before an edit.
          <FeedCard post={item} author={me && item.author.id === me.id ? me : item.author} />
        )}
        ItemSeparatorComponent={FeedCardGap}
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
              <Text style={styles.messageTitle}>Nothing here yet</Text>
              <Text style={styles.messageBody}>Posts from everyone show up here, newest first.</Text>
            </View>
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator color={Colors.textSecondary} style={styles.spinner} />
          ) : posts.length > 0 && !nextCursor ? (
            <Text style={styles.end}>You’re all caught up</Text>
          ) : undefined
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
        contentContainerStyle={[styles.column, styles.content, { paddingBottom: bottomInset }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  column: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
  },
  headerRule: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.backgroundSelected,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingBottom: Spacing.three,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: Colors.text,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingTop: Spacing.three,
  },
  spinner: {
    marginVertical: Spacing.five,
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
  end: {
    marginVertical: Spacing.five,
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
