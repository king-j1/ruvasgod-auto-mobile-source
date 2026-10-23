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
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>RUVASGOD AUTO</Text>
        <Text style={styles.heading}>Forgot Password</Text>
        <Text style={styles.subtitle}>
          Enter your email and we will send reset instructions if an account
          exists.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Email address</Text>
          <TextInput
            accessibilityLabel="Email address"
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#777777"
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
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Send Reset Instructions</Text>
            )}
          </Pressable>

          <Link href="/login" style={styles.link}>
            Back to Sign In
          </Link>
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
