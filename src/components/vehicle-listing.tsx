import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VehicleCard } from '@/components/vehicle-card';
import { Colors, MaxContentWidth } from '@/constants/theme';
import { useVehicles } from '@/hooks/use-vehicles';
import { vehicleMatchesSearch } from '@/lib/vehicles';

const colors = Colors.light;

type ListingMode = 'sale' | 'rent' | 'all';

const copy: Record<ListingMode, { title: string; description: string }> = {
  sale: {
    title: 'Cars for sale',
    description: 'Browse vehicles available to make your own.',
  },
  rent: {
    title: 'Cars for rent',
    description: 'Compare daily rental options when pricing is available.',
  },
  all: {
    title: 'Explore vehicles',
    description: 'Browse the latest vehicles in our inventory.',
  },
};

type VehicleListingProps = {
  mode: ListingMode;
};

export function VehicleListing({ mode }: VehicleListingProps) {
  const [search, setSearch] = useState('');
  const { vehicles, loading, error } = useVehicles();
  const filteredVehicles = useMemo(
    () =>
      vehicles
        .filter((vehicle) =>
          mode === 'sale'
            ? vehicle.availableForSale
            : mode === 'rent'
              ? vehicle.availableForRent
              : vehicle.availableForSale || vehicle.availableForRent
        )
        .filter((vehicle) => vehicleMatchesSearch(vehicle, search)),
    [mode, search, vehicles]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={filteredVehicles}
        keyExtractor={(vehicle) => vehicle.id}
        renderItem={({ item }) => (
          <VehicleCard vehicle={item} mode={mode === 'all' ? undefined : mode} />
        )}
        contentContainerStyle={styles.content}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Return to home"
                onPress={() => router.replace('/')}
                hitSlop={10}
                style={styles.backButton}>
                <Text style={styles.backArrow}>‹</Text>
              </Pressable>
              <View>
                <Text style={styles.brand}>RUVASGOD AUTO</Text>
                <Text style={styles.brandSubtitle}>YOUR NEXT DRIVE STARTS HERE</Text>
              </View>
            </View>
            <Text style={styles.title}>{copy[mode].title}</Text>
            <Text style={styles.description}>{copy[mode].description}</Text>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search make, model or year"
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
                returnKeyType="search"
                accessibilityLabel="Search listed vehicles"
              />
              {search.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear vehicle search"
                  onPress={() => setSearch('')}
                  hitSlop={10}>
                  <Text style={styles.clearSearch}>Clear</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.resultHeader}>
              <Text style={styles.resultHeading}>
                {mode === 'sale'
                  ? 'Available to buy'
                  : mode === 'rent'
                    ? 'Available to rent'
                    : 'Inventory'}
              </Text>
              {!loading && !error && (
                <Text style={styles.resultCount}>
                  {filteredVehicles.length} {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
                </Text>
              )}
            </View>
            {loading && (
              <View style={styles.messageCard}>
                <Text style={styles.messageText}>Loading vehicles…</Text>
              </View>
            )}
            {!loading && error && (
              <View style={styles.messageCard}>
                <Text style={styles.messageTitle}>Could not load vehicles</Text>
                <Text style={styles.messageText}>{error}</Text>
              </View>
            )}
            {!loading && !error && filteredVehicles.length === 0 && (
              <View style={styles.messageCard}>
                <Text style={styles.messageTitle}>
                  {search ? 'No matching vehicles' : 'No vehicles listed yet'}
                </Text>
                <Text style={styles.messageText}>
                  {search
                    ? 'Try another make, model or year.'
                    : 'Please check back later for new listings.'}
                </Text>
              </View>
            )}
          </View>
        }
        style={styles.list}
        columnWrapperStyle={
          filteredVehicles.length === 1 ? [styles.row, styles.singleCardRow] : styles.row
        }
        ListFooterComponent={<View style={styles.footer} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 0,
    paddingBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 24,
    backgroundColor: colors.navy,
    marginHorizontal: -18,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(251, 248, 241, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    color: colors.goldLight,
    fontSize: 29,
    lineHeight: 32,
    marginTop: -3,
  },
  brand: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  brandSubtitle: {
    color: colors.goldLight,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginTop: 4,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 8,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  searchBox: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 13,
    marginTop: 18,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  searchIcon: {
    color: colors.gold,
    fontSize: 24,
    marginRight: 8,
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
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 13,
  },
  resultHeading: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  resultCount: {
    color: colors.goldDark,
    fontSize: 12,
    fontWeight: '700',
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  singleCardRow: {
    justifyContent: 'flex-start',
  },
  messageCard: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  messageTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  messageText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  footer: {
    height: 28,
  },
});
