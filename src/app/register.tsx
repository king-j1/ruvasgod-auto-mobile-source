
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';

import {
  AuthShell,
  authShellStyles as styles,
} from '@/components/auth-screen-ui';
import { register as registerAccount, getValidationMessage } from '@/lib/auth';
import type { RegisterFormData } from '@/lib/validation';

const initialForm: RegisterFormData = {
  name: '',
  username: '',
  email: '',
  phone: '',
  password: '',
};

export default function RegisterScreen() {
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(field: keyof RegisterFormData, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  }

  async function handleRegister() {
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const result = await registerAccount(form);

      Alert.alert(
        'Account created',
        result.message || 'Your account has been created. Please sign in.',
        [{ text: 'Continue to login', onPress: () => router.replace('/login') }],
      );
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
        <ScrollView contentContainerStyle={scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>RUVASGOD AUTO</Text>
          <Text style={styles.heading}>Create your account</Text>
          <Text style={styles.subtitle}>
            Join us to make buying and renting vehicles easier.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#8B93A1"
              value={form.name}
              onChangeText={(value) => updateField('name', value)}
              autoCapitalize="words"
              autoComplete="name"
              editable={!loading}
            />

            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="Choose a username"
              placeholderTextColor="#8B93A1"
              value={form.username}
              onChangeText={(value) => updateField('username', value)}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username-new"
              editable={!loading}
            />

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#8B93A1"
              value={form.email}
              onChangeText={(value) => updateField('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!loading}
            />

            <Text style={styles.label}>Phone number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#8B93A1"
              value={form.phone}
              onChangeText={(value) => updateField('phone', value)}
              keyboardType="phone-pad"
              autoComplete="tel"
              editable={!loading}
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="At least 12 characters"
                placeholderTextColor="#8B93A1"
                value={form.password}
                onChangeText={(value) => updateField('password', value)}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                editable={!loading}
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

            {!!error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0F1B2D" />
              ) : (
                <Text style={styles.buttonText}>Create account</Text>
              )}
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/login" style={styles.link}>
                Sign in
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

const screenFill = StyleSheet.flatten({ flex: 1 });

const scrollContent = StyleSheet.flatten({
  flexGrow: 1,
  justifyContent: 'center',
  paddingVertical: 30,
});
