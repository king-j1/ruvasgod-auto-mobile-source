
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VehicleCard } from '@/components/vehicle-card';
import { GPSMapBackground } from '@/components/gps-map-background';
import { Colors, HeroImages, MaxContentWidth } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useVehicles } from '@/hooks/use-vehicles';
import { vehicleMatchesSearch } from '@/lib/vehicles';

const colors = Colors.light;

const navigationItems = [
  { label: 'Home', href: '/' },
  { label: 'Buy', href: '/buy' },
  { label: 'Rent', href: '/rent' },
  { label: 'Explore', href: '/explore' },
  { label: 'Customer Verification', href: '/verification' },
] as const;

const guestNavigationItems = [
  { label: 'Login', href: '/login' },
  { label: 'Register', href: '/register' },
] as const;

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const { token, signOut } = useAuth();
  const { vehicles, loading, error } = useVehicles();

  const featuredVehicles = useMemo(
    () =>
      vehicles
        .filter(
          (vehicle) =>
            vehicle.availableForSale || vehicle.availableForRent
        )
        .filter((vehicle) => vehicleMatchesSearch(vehicle, search))
        .slice(0, 6),
    [search, vehicles]
  );

  async function logout() {
    try {
      await signOut();
      setMenuOpen(false);
      router.replace('/login');
    } catch {
      Alert.alert('Unable to log out', 'Please try again.');
    }
  }

  function confirmLogout() {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        void logout();
      }
      return;
    }

    Alert.alert('Log out?', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void logout() },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand} numberOfLines={1}>RUVASGOD</Text>
            <Text style={styles.brandSubtitle}>AUTO</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/login')}
              style={({ pressed }) => [
                styles.accountButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.accountButtonText} numberOfLines={1}>
                Account
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/verification')}
              style={({ pressed }) => [
                styles.accountButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.accountButtonText} numberOfLines={1}>
                Verify
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              accessibilityState={{ expanded: menuOpen }}
              onPress={() => setMenuOpen((open) => !open)}
              style={({ pressed }) => [
                styles.menuButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.menuButtonText}>
                {menuOpen ? '×' : '☰'}
              </Text>
            </Pressable>
          </View>
        </View>

        {menuOpen && (
          <View style={styles.menuPanel}>
            <GPSMapBackground opacity={0.16} />
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Navigate</Text>
              <View style={styles.menuItems}>
                {navigationItems.map((item) => (
                  <Pressable
                    key={item.href}
                    accessibilityRole="link"
                    accessibilityLabel={item.label}
                    onPress={() => {
                      setMenuOpen(false);
                      router.push(item.href);
                    }}
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.menuItemIcon}>›</Text>
                    <Text style={styles.menuItemText}>{item.label}</Text>
                  </Pressable>
                ))}
                {token ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={confirmLogout}
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.menuItemIcon}>›</Text>
                    <Text style={styles.menuItemText}>Logout</Text>
                  </Pressable>
                ) : (
                  <>
                    {guestNavigationItems.map((item) => (
                      <Pressable
                        key={item.href}
                        accessibilityRole="link"
                        accessibilityLabel={item.label}
                        onPress={() => {
                          setMenuOpen(false);
                          router.push(item.href);
                        }}
                        style={({ pressed }) => [
                          styles.menuItem,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.menuItemIcon}>›</Text>
                        <Text style={styles.menuItemText}>{item.label}</Text>
                      </Pressable>
                    ))}
                  </>
                )}
              </View>
            </View>
          </View>
        )}

        {/* HERO AND SEARCH */}
        <View style={styles.hero}>
          <Image
            source={{ uri: HeroImages.hero }}
            style={styles.heroImage}
            contentFit="cover"
            transition={300}
            accessibilityLabel="Luxury sports car at night"
          />
          <View style={styles.heroScrim} pointerEvents="none" />
          <View style={styles.heroBody}>
            <Text style={styles.eyebrow}>
              DRIVE WITH CONFIDENCE
            </Text>

            <Text style={styles.heroTitle}>
              The right car.{'\n'}The right journey.
            </Text>

            <Text style={styles.heroDescription}>
              Discover quality vehicles to own or rent, all in one place.
            </Text>

            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search make, model or year"
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
                returnKeyType="search"
                accessibilityLabel="Search vehicles"
              />

              {search.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear vehicle search"
                  onPress={() => setSearch('')}
                  hitSlop={10}
                >
                  <Text style={styles.clearSearch}>Clear</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>

        {/* BUY AND RENT */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionCopy}>
            <Text style={styles.sectionTitle}>
              What are you looking for?
            </Text>

            <Text style={styles.sectionSubtitle}>
              Choose a way to get moving
            </Text>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/buy')}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.actionIconBox}>
                <Text style={styles.actionIcon}>↗</Text>
              </View>

              <Text style={styles.actionTitle}>Buy a car</Text>

              <Text style={styles.actionDescription}>
                Find a vehicle to call yours.
              </Text>

              <Text style={styles.actionArrow}>
                Browse cars →
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/rent')}
              style={({ pressed }) => [
                styles.actionCard,
                styles.actionCardGold,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.actionIconBox,
                  styles.actionIconBoxGold,
                ]}
              >
                <Text
                  style={[
                    styles.actionIcon,
                    styles.actionIconGold,
                  ]}
                >
                  ⌑
                </Text>
              </View>

              <Text style={styles.actionTitle}>Rent a car</Text>

              <Text style={styles.actionDescription}>
                Flexible options for every trip.
              </Text>

              <Text style={styles.actionArrow}>
                Explore rentals →
              </Text>
            </Pressable>
          </View>
        </View>

        {/* FEATURED VEHICLES */}
        <View style={styles.featuredHeader}>
          <View style={styles.sectionCopy}>
            <Text style={styles.sectionTitle}>
              Featured vehicles
            </Text>

            <Text style={styles.sectionSubtitle}>
              A selection from our inventory
            </Text>
          </View>

          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/explore')}
            hitSlop={8}
          >
            <Text style={styles.viewAll}>View all →</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageText}>
              Loading available vehicles…
            </Text>
          </View>
        ) : error ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageTitle}>
              Vehicles are unavailable
            </Text>

            <Text style={styles.messageText}>{error}</Text>
          </View>
        ) : featuredVehicles.length === 0 ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageTitle}>
              {search
                ? 'No matching vehicles'
                : 'No vehicles to feature yet'}
            </Text>

            <Text style={styles.messageText}>
              {search
                ? 'Try another make, model or year.'
                : 'Check back soon for available cars.'}
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredList}
          >
            {featuredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                variant="featured"
                width={320}
              />
            ))}
          </ScrollView>
        )}

        {/* FOOTER */}
        <View style={styles.footer}>
          <Image
            source={require('@/assets/images/ruvasgod-mark.png')}
            style={styles.footerLogo}
            contentFit="contain"
            accessibilityLabel="Ruvasgod Auto"
          />

          <Text style={styles.footerText}>
            Confidence in every journey.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 88 : 12,
    paddingBottom: 36,
    maxWidth: MaxContentWidth + 360,
    width: '100%',
    alignSelf: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 24,
  },

  brandBlock: {
    flexShrink: 1,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  accountButton: {
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.white,
  },

  accountButtonText: {
    color: colors.goldDark,
    fontSize: 12,
    fontWeight: '700',
  },

  menuButton: {
    width: 38,
    height: 38,
    flexShrink: 0,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuButtonText: {
    color: colors.goldDark,
    fontSize: 20,
    fontWeight: '700',
  },

  brand: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  brandSubtitle: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 2,
  },

  menuPanel: {
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 18,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E7E0D3',
    backgroundColor: '#FAF7F0',
  },

  menuContent: {
    zIndex: 1,
  },

  menuTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },

  menuItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },

  menuItem: {
    width: '48%',
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E7E0D3',
    backgroundColor: '#FFFEFC',
  },

  menuItemIcon: {
    color: colors.goldDark,
    fontSize: 20,
    fontWeight: '800',
    marginRight: 8,
  },

  menuItemText: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },

  hero: {
    backgroundColor: colors.navy,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 28,
  },

  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },

  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 19, 34, 0.62)',
  },

  heroBody: {
    padding: 24,
  },

  eyebrow: {
    color: colors.goldLight,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginBottom: 14,
  },

  heroTitle: {
    color: colors.white,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1,
    textShadowColor: 'rgba(10, 19, 34, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  heroDescription: {
    color: '#E8E0D4',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 22,
  },

  searchBox: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },

  searchIcon: {
    color: colors.gold,
    fontSize: 25,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 12,
  },

  clearSearch: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    paddingLeft: 8,
  },

  sectionHeader: {
    marginBottom: 28,
  },

  sectionCopy: {
    flexShrink: 1,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 5,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },

  actionCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 190,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },

  actionCardGold: {
    backgroundColor: '#F0E5CF',
    borderColor: '#E2D0AB',
  },

  actionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  actionIconBoxGold: {
    backgroundColor: '#E8D8B9',
  },

  actionIcon: {
    color: colors.goldDark,
    fontSize: 20,
    fontWeight: '800',
  },

  actionIconGold: {
    color: colors.ink,
  },

  actionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },

  actionDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
    minHeight: 34,
  },

  actionArrow: {
    color: colors.goldDark,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 12,
  },

  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },

  viewAll: {
    color: colors.goldDark,
    fontSize: 13,
    fontWeight: '800',
  },

  featuredList: {
    gap: 14,
    paddingBottom: 4,
  },

  messageCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },

  messageTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },

  messageText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },

  footer: {
    alignItems: 'center',
    marginTop: 34,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  footerLogo: {
    width: 50,
    height: 40,
  },

  footerText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },

  pressed: {
    opacity: 0.78,
  },
});
