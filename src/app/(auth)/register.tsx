import { Link } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Platform, Text, type TextInput } from 'react-native';

import { AuthScreen, footerStyles } from '@/components/auth/auth-screen';
import { Button } from '@/components/ui/button';
import { PasswordField, TextField } from '@/components/ui/text-field';
import {
  DISPLAY_NAME_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  POST_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
} from '@/constants/limits';
import { useSession } from '@/hooks/use-session';
import { ApiError } from '@/lib/api';
import { registrationErrors, type FieldErrors } from '@/lib/validation';
import type { RegisterRequest } from '@/types/api';

type Field = keyof RegisterRequest;

export default function RegisterScreen() {
  const { register } = useSession();
  const usernameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [form, setForm] = useState<RegisterRequest>({ displayName: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field: Field, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    // Editing a field clears its error; the next submit checks it again.
    setErrors(({ [field]: _cleared, ...rest }) => rest);
  }

  async function submit() {
    if (submitting) return;

    const input: RegisterRequest = {
      ...form,
      displayName: form.displayName.trim(),
      email: form.email.trim(),
    };
    const problems = registrationErrors(input);
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length > 0) return;

    setSubmitting(true);
    try {
      await register(input);
      // Account created and logged in: the root layout switches to the app.
    } catch (error) {
      setSubmitting(false);
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
        setErrors(error.fields);
      } else {
        setFormError(error instanceof ApiError ? error.message : 'Creating the account failed. Try again.');
      }
    }
  }

  return (
    <AuthScreen
      title="Create your account"
      subtitle={`Share short posts of up to ${POST_MAX_LENGTH} characters.`}
      footer={
        <Text style={footerStyles.text}>
          Already have an account?{' '}
          <Link href="/login" dismissTo style={footerStyles.link}>
            Log in
          </Link>
        </Text>
      }>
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
        onSubmitEditing={() => usernameRef.current?.focus()}
      />

      <TextField
        ref={usernameRef}
        label="Username"
        prefix="@"
        hint="Letters, numbers and underscores"
        value={form.username}
        // Usernames are stored lowercase without spaces, so show them that way as they're typed.
        onChangeText={(text) => update('username', text.replace(/^@/, '').replace(/\s/g, '').toLowerCase())}
        error={errors.username}
        maxLength={USERNAME_MAX_LENGTH}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        autoComplete={Platform.select({ android: 'username-new', default: 'username' })}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />

      <TextField
        ref={emailRef}
        label="Email"
        value={form.email}
        onChangeText={(text) => update('email', text)}
        error={errors.email}
        maxLength={EMAIL_MAX_LENGTH}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />

      <PasswordField
        ref={passwordRef}
        label="Password"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters`}
        value={form.password}
        onChangeText={(text) => update('password', text)}
        error={errors.password}
        maxLength={PASSWORD_MAX_LENGTH}
        autoComplete="new-password"
        passwordRules={`minlength: ${PASSWORD_MIN_LENGTH}; maxlength: ${PASSWORD_MAX_LENGTH};`}
        returnKeyType="go"
        onSubmitEditing={submit}
      />

      {formError ? (
        <Text role="alert" style={footerStyles.formError}>
          {formError}
        </Text>
      ) : null}

      <Button title="Create account" onPress={submit} loading={submitting} />
    </AuthScreen>
  );
}
