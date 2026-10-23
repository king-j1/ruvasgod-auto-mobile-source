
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
import { Link, router } from 'expo-router';

import { login as loginAccount, getValidationMessage } from '@/lib/auth';
import { useAuth } from '@/contexts/auth-context';
import type { LoginFormData } from '@/lib/validation';

export default function LoginScreen() {
  const { signIn } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const result = await loginAccount({
        identifier: identifier.trim(),
        password,
      } satisfies LoginFormData);

      await signIn(result.token!);

      router.replace('/');
    } catch (err) {
      setError(getValidationMessage(err));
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
        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Sign in to continue to your account and bookings.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Email or username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter email or username"
            placeholderTextColor="#777777"
            value={identifier}
            onChangeText={(value) => {
              setIdentifier(value);
              setError('');
            }}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            editable={!loading}
            returnKeyType="next"
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordInputContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Enter your password"
              placeholderTextColor="#777777"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError('');
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="current-password"
              editable={!loading}
              onSubmitEditing={handleLogin}
              returnKeyType="go"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              accessibilityState={{ checked: showPassword }}
              hitSlop={8}
              onPress={() => setShowPassword((visible) => !visible)}
              style={styles.passwordToggle}
            >
              <Text style={styles.passwordToggleIcon}>
                {showPassword ? '◉̸' : '◉'}
              </Text>
            </Pressable>
          </View>

          <Link href="/forgot-password" style={styles.forgotPasswordLink}>
            Forgot Password?
          </Link>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to Ruvasgod Auto? </Text>
            <Link href="/register" style={styles.link}>
              Create an account
            </Link>
          </View>

          <Pressable
            style={styles.backButton}
            onPress={() => router.replace('/')}
          >
            <Text style={styles.backText}>Back to vehicles</Text>
          </Pressable>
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
  forgotPasswordLink: {
    color: '#8A6207',
    fontSize: 13,
    fontWeight: '700',
    alignSelf: 'flex-end',
    marginTop: 12,
  },
  error: { color: '#B42318', marginTop: 14, lineHeight: 20 },
  button: {
    backgroundColor: '#A87908',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 22,
  },
  footerText: { color: '#62666B', fontSize: 14 },
  link: { color: '#8A6207', fontSize: 14, fontWeight: '700' },
  backButton: { alignItems: 'center', marginTop: 22 },
  backText: { color: '#62666B', fontSize: 14 },
});
