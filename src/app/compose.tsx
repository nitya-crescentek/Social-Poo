import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { closeModal, ModalHeader } from '@/components/ui/modal-header';
import { POST_MAX_LENGTH } from '@/constants/limits';
import { Colors, FontFamily, Spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { ApiError } from '@/lib/api';
import { postCreated } from '@/lib/post-events';
import { postTextError } from '@/lib/validation';
import type { CreatePostRequest, CreatePostResponse } from '@/types/api';

/** Characters left at which the counter turns yellow. */
const WARN_AT = 20;

// Opened by "Add post" on the profile. Shown as a modal over the tabs.
export default function ComposeScreen() {
  const { authRequest } = useSession();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  const length = text.trim().length;
  const remaining = POST_MAX_LENGTH - length;

  async function post() {
    const problem = postTextError(text);
    if (problem) {
      setError(problem);
      return;
    }
    setPosting(true);
    setError(null);
    try {
      const body: CreatePostRequest = { text };
      const { post: saved } = await authRequest<CreatePostResponse>('/api/posts', { method: 'POST', body });
      // Lists on screen put it at the top without loading again.
      postCreated(saved);
      closeModal();
    } catch (failure) {
      setPosting(false);
      setError(
        failure instanceof ApiError ? (failure.fields.text ?? failure.message) : 'Posting failed. Try again.',
      );
    }
  }

  // iOS shows modals as a sheet that already clears the status bar.
  const paddingTop = Platform.OS === 'ios' ? Spacing.three : insets.top + Spacing.three;

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { paddingTop, paddingBottom: insets.bottom + Spacing.three }]}>
      <View style={styles.column}>
        <ModalHeader
          action={
            <Button
              title="Post"
              size="small"
              onPress={post}
              loading={posting}
              disabled={length === 0 || remaining < 0}
            />
          }
        />

        <TextInput
          aria-label="Post text"
          value={text}
          onChangeText={(value) => {
            setText(value);
            setError(null);
          }}
          placeholder="Write a post"
          placeholderTextColor={Colors.textSecondary}
          selectionColor={Colors.accent}
          cursorColor={Colors.accent}
          multiline
          autoFocus
          style={styles.input}
        />

        <View style={styles.footer}>
          <Text role={error ? 'alert' : undefined} style={styles.error}>
            {error ?? ''}
          </Text>
          <Text
            aria-label={remaining >= 0 ? `${remaining} characters left` : `${-remaining} characters over the limit`}
            accessibilityLiveRegion="polite"
            style={[
              styles.counter,
              remaining <= WARN_AT && styles.counterWarn,
              remaining < 0 && styles.counterOver,
            ]}>
            {remaining}
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    backgroundColor: Colors.background,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  input: {
    flex: 1,
    marginTop: Spacing.four,
    fontFamily: FontFamily.regular,
    fontSize: 20,
    lineHeight: 28,
    color: Colors.text,
    textAlignVertical: 'top',
    // The whole screen is the input and the caret shows focus, so no outline.
    // Chrome draws its default `auto` outline whatever the width, so replace
    // the style too: a solid outline 0 wide draws nothing.
    ...Platform.select({ web: { outlineWidth: 0, outlineStyle: 'solid' } }),
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  error: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.danger,
  },
  counter: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    color: Colors.textSecondary,
  },
  counterWarn: {
    color: Colors.accent,
  },
  counterOver: {
    color: Colors.danger,
  },
});
