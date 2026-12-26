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

import {
  AuthShell,
  authShellStyles as styles,
} from '@/components/auth-screen-ui';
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
      style={screenFill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AuthShell>
        <ScrollView contentContainerStyle={scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>RUVASGOD AUTO</Text>
          <Text style={styles.heading}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Choose a new password with at least 12 characters.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>New password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                accessibilityLabel="New password"
                style={[styles.input, styles.passwordInput]}
                placeholder="At least 12 characters"
                placeholderTextColor="#8B93A1"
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
                placeholderTextColor="#8B93A1"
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
                  <ActivityIndicator color="#0F1B2D" />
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
      </AuthShell>
    </KeyboardAvoidingView>
  );
}

const screenFill = StyleSheet.flatten({ flex: 1 });

const scrollContent = StyleSheet.flatten({
  flexGrow: 1,
  justifyContent: 'center',
  paddingVertical: 30,
});
