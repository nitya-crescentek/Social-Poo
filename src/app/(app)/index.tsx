import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { BottomTabInset, Colors, FontFamily, Spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';

// Placeholder until the feed is built: shows who's logged in, and logs out.
export default function HomeScreen() {
  const { session, logOut } = useSession();
  const insets = useSafeAreaInsets();

  if (!session) return null;
  const { user } = session;

  // On web the tab bar floats over the top of the screen instead of sitting at the bottom.
  const paddingTop = Platform.OS === 'web' ? Spacing.six + Spacing.four : insets.top + Spacing.five;

  return (
    <View
      style={[styles.screen, { paddingTop, paddingBottom: insets.bottom + BottomTabInset + Spacing.four }]}>
      <View style={styles.column}>
        <Text role="heading" style={styles.title}>
          Home
        </Text>
        <Text style={styles.body}>
          Logged in as <Text style={styles.name}>{user.displayName}</Text> (@{user.username})
        </Text>
        <View style={styles.actions}>
          <Button title="Log out" variant="secondary" onPress={logOut} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    backgroundColor: Colors.background,
  },
  column: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: Colors.text,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    lineHeight: 25,
    color: Colors.textSecondary,
  },
  name: {
    fontFamily: FontFamily.semibold,
    color: Colors.text,
  },
  actions: {
    marginTop: Spacing.three,
    alignItems: 'flex-start',
  },
});
