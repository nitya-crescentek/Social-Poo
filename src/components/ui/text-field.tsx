import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Colors, FontFamily, Spacing } from '@/constants/theme';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Shown in red under the field, in place of the hint. */
  error?: string;
  /** Guidance shown under the field until there's an error. */
  hint?: string;
  /** Fixed text before what the user types, such as "@". */
  prefix?: string;
  /** Shown at the end of the field, such as a Show button. */
  accessory?: ReactNode;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function TextField({
  label,
  error,
  hint,
  prefix,
  accessory,
  ref,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const message = error ?? hint;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.box,
          inputProps.multiline && styles.boxMultiline,
          focused && styles.boxFocused,
          error !== undefined && styles.boxError,
        ]}>
        {prefix ? (
          <Text aria-hidden style={styles.prefix}>
            {prefix}
          </Text>
        ) : null}
        <TextInput
          ref={ref}
          aria-label={label}
          aria-invalid={error !== undefined}
          placeholderTextColor={Colors.textSecondary}
          selectionColor={Colors.accent}
          cursorColor={Colors.accent}
          style={[styles.input, inputProps.multiline && styles.inputMultiline]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {accessory}
      </View>

      {message ? (
        <Text role={error ? 'alert' : undefined} style={[styles.message, error !== undefined && styles.error]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
}

/** A password field with a Show / Hide toggle. */
export function PasswordField(props: Omit<TextFieldProps, 'secureTextEntry' | 'accessory'>) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      accessory={
        <Pressable
          role="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          hitSlop={8}
          onPress={() => setVisible((value) => !value)}
          style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}>
          <Text style={styles.toggleText}>{visible ? 'Hide' : 'Show'}</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.two,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: Spacing.three,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundElement,
  },
  boxMultiline: {
    height: undefined,
    minHeight: 112,
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  boxFocused: {
    borderColor: Colors.text,
  },
  boxError: {
    borderColor: Colors.danger,
  },
  prefix: {
    fontFamily: FontFamily.medium,
    fontSize: 17,
    color: Colors.textSecondary,
    marginRight: 2,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.text,
    // The field's own border shows focus; drop the browser's outline on top of it.
    // Chrome draws its default `auto` outline whatever the width, so replace
    // the style too: a solid outline 0 wide draws nothing.
    ...Platform.select({ web: { outlineWidth: 0, outlineStyle: 'solid' } }),
  },
  inputMultiline: {
    height: undefined,
    minHeight: 88,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  message: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  error: {
    color: Colors.danger,
  },
  toggle: {
    marginLeft: Spacing.two,
    paddingVertical: Spacing.one,
  },
  togglePressed: {
    opacity: 0.6,
  },
  toggleText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: Colors.text,
  },
});
