import Constants from 'expo-constants';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Caret } from '@/components/ui/caret';
import { Colors, FontFamily, Spacing } from '@/constants/theme';

const APP_NAME = Constants.expoConfig?.name ?? 'social-poo';
const TITLE_SIZE = 40;

type AuthScreenProps = {
  title: string;
  subtitle?: string;
  /** The form. */
  children: ReactNode;
  /** Pinned to the bottom: the link to the other auth screen. */
  footer: ReactNode;
};

/** The shared layout of the log in and create account screens. */
export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.four, paddingBottom: insets.bottom + Spacing.four },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag">
        <View style={styles.column}>
          <Text style={styles.wordmark}>{APP_NAME}</Text>

          <View style={styles.heading}>
            {/* The cursor makes the headline read like a post being written. */}
            <Text role="heading" style={styles.title}>
              {title}
              <Caret fontSize={TITLE_SIZE} />
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>

          <View style={styles.form}>{children}</View>

          <View style={styles.footer}>{footer}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
  },
  column: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  wordmark: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    letterSpacing: -0.2,
    color: Colors.text,
  },
  heading: {
    marginTop: Spacing.six,
    gap: Spacing.three,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: TITLE_SIZE,
    lineHeight: 44,
    letterSpacing: -1.2,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    lineHeight: 25,
    color: Colors.textSecondary,
  },
  form: {
    marginTop: Spacing.five,
    gap: 20,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: Spacing.five,
    alignItems: 'center',
  },
});

/** "Question? Link" line for the footer. */
export const footerStyles = StyleSheet.create({
  text: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  link: {
    fontFamily: FontFamily.semibold,
    color: Colors.text,
    textDecorationLine: 'underline',
  },
  formError: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.danger,
  },
});
