import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, type TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { closeModal, ModalHeader } from '@/components/ui/modal-header';
import { TextField } from '@/components/ui/text-field';
import { BIO_MAX_LENGTH, DISPLAY_NAME_MAX_LENGTH } from '@/constants/limits';
import { Colors, FontFamily, Spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { ApiError } from '@/lib/api';
import { profileErrors, type FieldErrors } from '@/lib/validation';
import type { MeResponse, UpdateProfileRequest } from '@/types/api';

type Field = keyof UpdateProfileRequest;

// Opened by "Edit profile" on the Account tab. Shown as a modal over the tabs.
export default function EditProfileScreen() {
  const { session, authRequest, updateUser } = useSession();
  const insets = useSafeAreaInsets();
  const bioRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [form, setForm] = useState<UpdateProfileRequest>({
    displayName: session?.user.displayName ?? '',
    bio: session?.user.bio ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!session) return null;

  const input: UpdateProfileRequest = { displayName: form.displayName.trim(), bio: form.bio.trim() };
  const changed = input.displayName !== session.user.displayName || input.bio !== session.user.bio;

  function update(field: Field, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors(({ [field]: _cleared, ...rest }) => rest);
  }

  async function save() {
    const problems = profileErrors(input);
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length > 0) return;

    setSaving(true);
    try {
      const { user } = await authRequest<MeResponse>('/api/users/me', { method: 'PATCH', body: input });
      await updateUser(user);
      closeModal();
    } catch (error) {
      setSaving(false);
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) setErrors(error.fields);
      else setFormError(error instanceof ApiError ? error.message : 'Saving failed. Try again.');
    }
  }

  // iOS shows modals as a sheet that already clears the status bar.
  const paddingTop = Platform.OS === 'ios' ? Spacing.three : insets.top + Spacing.three;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop, paddingBottom: insets.bottom + Spacing.four }]}>
        <View style={styles.column}>
          <ModalHeader
            title="Edit profile"
            action={<Button title="Save" size="small" onPress={save} loading={saving} disabled={!changed} />}
          />

          <View style={styles.form}>
            <TextField
              label="Name"
              value={form.displayName}
              onChangeText={(text) => update('displayName', text)}
              error={errors.displayName}
              maxLength={DISPLAY_NAME_MAX_LENGTH}
              autoCapitalize="words"
              autoComplete="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => bioRef.current?.focus()}
            />

            <TextField
              ref={bioRef}
              label="Bio"
              value={form.bio}
              onChangeText={(text) => update('bio', text)}
              error={errors.bio}
              hint={`${BIO_MAX_LENGTH - form.bio.trim().length} characters left`}
              maxLength={BIO_MAX_LENGTH}
              placeholder="A line or two about you"
              multiline
            />

            {formError ? (
              <Text role="alert" style={styles.formError}>
                {formError}
              </Text>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
  },
  column: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  form: {
    marginTop: Spacing.four,
    gap: 20,
  },
  formError: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.danger,
  },
});
