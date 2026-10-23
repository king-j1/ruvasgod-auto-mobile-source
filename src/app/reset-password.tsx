import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, router, useLocalSearchParams } from 'expo-router';

import { resetPassword } from '@/lib/auth';

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (loading) return;

    setError('');
    setSuccess(false);

    if (!token) {
      setError('This password reset link is invalid or expired.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await resetPassword(token, password);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reset your password.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>RUVASGOD AUTO</Text>
        <Text style={styles.heading}>Reset Password</Text>
        <Text style={styles.subtitle}>
          Choose a new password with at least 12 characters.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>New password</Text>
          <View style={styles.passwordInputContainer}>
            <TextInput
              accessibilityLabel="New password"
              style={[styles.input, styles.passwordInput]}
              placeholder="At least 12 characters"
              placeholderTextColor="#777777"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError('');
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              editable={!loading && !success}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide new password' : 'Show new password'}
              accessibilityState={{ checked: showPassword }}
              hitSlop={8}
              disabled={success}
              onPress={() => setShowPassword((visible) => !visible)}
              style={styles.passwordToggle}
            >
              <Text style={styles.passwordToggleIcon}>
                {showPassword ? '◉̸' : '◉'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Confirm new password</Text>
          <View style={styles.passwordInputContainer}>
            <TextInput
              accessibilityLabel="Confirm new password"
              style={[styles.input, styles.passwordInput]}
              placeholder="Re-enter your new password"
              placeholderTextColor="#777777"
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                setError('');
              }}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              editable={!loading && !success}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                showConfirmPassword
                  ? 'Hide confirmation password'
                  : 'Show confirmation password'
              }
              accessibilityState={{ checked: showConfirmPassword }}
              hitSlop={8}
              disabled={success}
              onPress={() => setShowConfirmPassword((visible) => !visible)}
              style={styles.passwordToggle}
            >
              <Text style={styles.passwordToggleIcon}>
                {showConfirmPassword ? '◉̸' : '◉'}
              </Text>
            </Pressable>
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}
          {success && (
            <Text accessibilityLiveRegion="polite" style={styles.success}>
              Password reset successfully. You can now sign in with your new
              password.
            </Text>
          )}

          {success ? (
            <Pressable
              accessibilityRole="button"
              style={styles.button}
              onPress={() => router.replace('/login')}
            >
              <Text style={styles.buttonText}>Back to Sign In</Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={() => void handleSubmit()}
              disabled={loading || !token}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Reset Password</Text>
              )}
            </Pressable>
          )}

          {!success && (
            <Link href="/login" style={styles.link}>
              Back to Sign In
            </Link>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F4ED' },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  brand: {
    color: '#A87908',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12,
  },
  heading: { color: '#20252B', fontSize: 29, fontWeight: '800' },
  subtitle: {
    color: '#62666B',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 28,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7E0D3',
  },
  label: {
    color: '#30343A',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D8D4CC',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    color: '#20252B',
    fontSize: 15,
    backgroundColor: '#FFFEFC',
  },
  passwordInputContainer: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingRight: 48 },
  passwordToggle: {
    position: 'absolute',
    right: 12,
    minWidth: 28,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordToggleIcon: { color: '#8A6207', fontSize: 18, fontWeight: '700' },
  error: { color: '#B42318', marginTop: 14, lineHeight: 20 },
  success: { color: '#217A42', marginTop: 14, lineHeight: 20 },
  button: {
    backgroundColor: '#A87908',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  link: {
    color: '#8A6207',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 22,
  },
});
