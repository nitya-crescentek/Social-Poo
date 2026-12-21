import { Link } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Text, type TextInput } from 'react-native';

import { AuthScreen, footerStyles } from '@/components/auth/auth-screen';
import { Button } from '@/components/ui/button';
import { PasswordField, TextField } from '@/components/ui/text-field';
import { useSession } from '@/hooks/use-session';
import { ApiError } from '@/lib/api';
import type { FieldErrors } from '@/lib/validation';
import type { LoginRequest } from '@/types/api';

export default function LoginScreen() {
  const { logIn } = useSession();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<keyof LoginRequest>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (submitting) return;

    const missing: FieldErrors<keyof LoginRequest> = {};
    if (!identifier.trim()) missing.identifier = 'Enter your email or username';
    if (!password) missing.password = 'Enter your password';
    setErrors(missing);
    setFormError(null);
    if (Object.keys(missing).length > 0) return;

    setSubmitting(true);
    try {
      await logIn({ identifier: identifier.trim(), password });
      // Logged in: the root layout switches to the app and this screen closes.
    } catch (error) {
      setSubmitting(false);
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
        setErrors(error.fields);
      } else {
        setFormError(error instanceof ApiError ? error.message : 'Logging in failed. Try again.');
      }
    }
  }

  return (
    <AuthScreen
      title="Log in"
      footer={
        <Text style={footerStyles.text}>
          New here?{' '}
          <Link href="/register" style={footerStyles.link}>
            Create an account
          </Link>
        </Text>
      }>
      <TextField
        label="Email or username"
        value={identifier}
        onChangeText={(text) => {
          setIdentifier(text);
          setErrors(({ identifier: _cleared, ...rest }) => rest);
        }}
        error={errors.identifier}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        autoComplete="username"
        keyboardType="email-address"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />

      <PasswordField
        ref={passwordRef}
        label="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          setErrors(({ password: _cleared, ...rest }) => rest);
        }}
        error={errors.password}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />

      {formError ? (
        <Text role="alert" style={footerStyles.formError}>
          {formError}
        </Text>
      ) : null}

      <Button title="Log in" onPress={submit} loading={submitting} />
    </AuthScreen>
  );
}
