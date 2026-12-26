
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

import {
  AuthShell,
  authShellStyles as styles,
} from '@/components/auth-screen-ui';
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
      style={screenFill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AuthShell>
        <ScrollView
          contentContainerStyle={authContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.brand}>RUVASGOD AUTO</Text>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in to continue to your account and bookings.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Email or username</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter email or username"
              placeholderTextColor="#8B93A1"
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
                placeholderTextColor="#8B93A1"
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

            <Link href="/forgot-password" style={forgotLinkStyle}>
              Forgot Password?
            </Link>

            {!!error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0F1B2D" />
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
      </AuthShell>
    </KeyboardAvoidingView>
  );
}

const authContent = StyleSheet.flatten({
  flexGrow: 1,
  justifyContent: 'center',
  paddingVertical: 30,
});

const forgotLinkStyle = StyleSheet.flatten([
  styles.link,
  { alignSelf: 'flex-end', marginTop: 12, fontSize: 13 },
]);

const screenFill = StyleSheet.flatten({ flex: 1 });
