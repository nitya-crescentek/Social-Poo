import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Colors, FontFamily, Spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { formatJoinedDate } from '@/lib/format';

/** The profile's "Account" tab: private account details, Edit profile and Log out. */
export function AccountTab({ bottomInset }: { bottomInset: number }) {
  const { session, logOut } = useSession();
  if (!session) return null;
  const { user } = session;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}>
      <Detail label="Username" value={`@${user.username}`} />
      <Detail label="Email" value={user.email} />
      <Detail label="Joined" value={formatJoinedDate(user.createdAt)} />

      <View style={styles.actions}>
        <Button title="Edit profile" onPress={() => router.push('/edit-profile')} />
        <Button title="Log out" variant="secondary" onPress={logOut} />
      </View>
    </ScrollView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  detail: {
    paddingVertical: Spacing.three,
    gap: Spacing.one,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.backgroundSelected,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  value: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    lineHeight: 24,
    color: Colors.text,
  },
  actions: {
    marginTop: Spacing.five,
    gap: Spacing.three,
  },
});
