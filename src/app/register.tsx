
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
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>RUVASGOD AUTO</Text>
        <Text style={styles.heading}>Create your account</Text>
        <Text style={styles.subtitle}>
          Join us to make buying and renting vehicles easier.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor="#777777"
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
            placeholderTextColor="#777777"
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
            placeholderTextColor="#777777"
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
            placeholderTextColor="#777777"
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
              placeholderTextColor="#777777"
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
              <ActivityIndicator color="#FFFFFF" />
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
  error: {
    color: '#B42318',
    marginTop: 14,
    lineHeight: 20,
  },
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
