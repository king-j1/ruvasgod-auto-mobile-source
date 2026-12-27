import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { BrandColors, Colors } from '@/constants/theme';

const colors = Colors.light;

/**
 * Shared visual shell for the authentication screens: a full-bleed automotive
 * photo with a navy scrim, and the existing form rendered inside a glass card.
 * Purely presentational — all form logic stays in each screen.
 */
export function AuthShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <View style={styles.screen}>
      <Image
        source={{ uri: 'https://images.pexels.com/photos/16176576/pexels-photo-16176576.jpeg?auto=compress&cs=tinysrgb&h=1200&w=900' }}
        style={styles.backdrop}
        contentFit="cover"
        transition={300}
        accessibilityLabel="Luxury vehicles in a premium showroom"
      />
      <View style={styles.scrim} pointerEvents="none" />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

export const authShellStyles = StyleSheet.create({
  brand: {
    color: BrandColors.goldLight,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 10,
    textAlign: 'center',
  },
  heading: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#C7CDD6',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    backgroundColor: 'rgba(15, 27, 45, 0.72)',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.35)',
    shadowColor: BrandColors.navyDeep,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 10,
  },
  label: {
    color: '#E7E0D0',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.35)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.white,
    fontSize: 15,
    backgroundColor: 'rgba(251, 248, 241, 0.08)',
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
  passwordToggleIcon: { color: BrandColors.goldLight, fontSize: 18, fontWeight: '700' },
  error: {
    color: '#F2A9A0',
    marginTop: 14,
    lineHeight: 20,
    fontSize: 13,
  },
  success: {
    color: '#9FD8AE',
    marginTop: 14,
    lineHeight: 20,
    fontSize: 13,
  },
  button: {
    backgroundColor: BrandColors.gold,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: BrandColors.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: BrandColors.navy, fontWeight: '800', fontSize: 16 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 20,
  },
  footerText: { color: '#C7CDD6', fontSize: 14 },
  link: { color: BrandColors.goldLight, fontSize: 14, fontWeight: '800' },
  backButton: { alignItems: 'center', marginTop: 20 },
  backText: { color: '#C7CDD6', fontSize: 14 },
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BrandColors.navyDeep,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 19, 34, 0.78)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 40,
  },
});
