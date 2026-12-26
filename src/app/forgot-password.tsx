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
import { Link } from 'expo-router';

import {
  AuthShell,
  authShellStyles as styles,
} from '@/components/auth-screen-ui';
import { forgotPassword } from '@/lib/auth';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (loading) return;

    setLoading(true);
    setError('');
    setMessage('');

    try {
      await forgotPassword(email);
      setMessage(
        'If an account exists for that email, reset instructions will be sent.',
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to request a password reset. Please try again.',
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
          <Text style={styles.heading}>Forgot Password</Text>
          <Text style={styles.subtitle}>
            Enter your email and we will send reset instructions if an account
            exists.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              accessibilityLabel="Email address"
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#8B93A1"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError('');
                setMessage('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!loading}
              returnKeyType="send"
              onSubmitEditing={() => void handleSubmit()}
            />

            {!!error && <Text style={styles.error}>{error}</Text>}
            {!!message && (
              <Text accessibilityLiveRegion="polite" style={styles.success}>
                {message}
              </Text>
            )}

            <Pressable
              accessibilityRole="button"
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={() => void handleSubmit()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0F1B2D" />
              ) : (
                <Text style={styles.buttonText}>Send Reset Instructions</Text>
              )}
            </Pressable>

            <Link href="/login" style={styles.link}>
              Back to Sign In
            </Link>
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
