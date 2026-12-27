import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import {
  formatVehiclePrice,
  Vehicle,
  vehicleImageUrl,
  vehicleTitle,
} from '@/lib/vehicles';

const colors = Colors.light;

type VehicleCardProps = {
  vehicle: Vehicle;
  mode?: 'sale' | 'rent';
  variant?: 'featured' | 'list';
  width?: number;
};

export function VehicleCard({
  vehicle,
  mode,
  variant = 'list',
  width,
}: VehicleCardProps) {
  const imageUrl = vehicleImageUrl(vehicle);
  const showSalePrice = mode === 'sale' || (!mode && vehicle.availableForSale);
  const showRentalPrices = mode === 'rent' || (!mode && vehicle.availableForRent);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${vehicleTitle(vehicle)} details`}
      onPress={() =>
        router.push({
          pathname: '/vehicle/[id]',
          params: { id: vehicle.id, mode: mode ?? 'all' },
        })
      }
      style={({ pressed }) => [
        styles.card,
        variant === 'featured' && styles.featuredCard,
        width !== undefined && { width },
        pressed && styles.pressed,
      ]}>
      <View style={styles.imageFrame}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
            accessibilityLabel={`${vehicleTitle(vehicle)} vehicle`}
          />
        ) : (
          <View style={styles.noImage}>
            <Text style={styles.noImageText}>Image not available</Text>
          </View>
        )}
        <View style={styles.badgeRow}>
          {vehicle.availableForSale && (
            <View style={[styles.badge, styles.badgeNavy]}>
              <Text style={styles.badgeNavyText}>FOR SALE</Text>
            </View>
          )}
          {vehicle.availableForRent && (
            <View style={[styles.badge, styles.badgeGold]}>
              <Text style={styles.badgeGoldText}>FOR RENT</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>
          {vehicleTitle(vehicle)}
        </Text>
        <Text style={styles.specifications} numberOfLines={1}>
          {[vehicle.bodyType, vehicle.fuelType, vehicle.transmission]
            .filter(Boolean)
            .join('  ·  ') || 'Vehicle details not provided'}
        </Text>
        {vehicle.mileage !== undefined && (
          <Text style={styles.mileage}>
            Mileage: {new Intl.NumberFormat('en-US').format(vehicle.mileage)}
          </Text>
        )}

        {showSalePrice && vehicle.price !== undefined && (
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Sale price</Text>
            <Text style={styles.price}>
              {formatVehiclePrice(vehicle.price, vehicle.currency)}
            </Text>
          </View>
        )}
        {showSalePrice && vehicle.price === undefined && (
          <Text style={styles.unconfigured}>Sale price not listed</Text>
        )}

        {showRentalPrices && (
          <View style={styles.rentalPrices}>
            {vehicle.selfDriveDailyPrice !== undefined && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Self-drive / day</Text>
                <Text style={styles.price}>
                  {formatVehiclePrice(vehicle.selfDriveDailyPrice, vehicle.currency)}
                </Text>
              </View>
            )}
            {vehicle.chauffeurDailyPrice !== undefined && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Chauffeur / day</Text>
                <Text style={styles.price}>
                  {formatVehiclePrice(vehicle.chauffeurDailyPrice, vehicle.currency)}
                </Text>
              </View>
            )}
            {vehicle.selfDriveDailyPrice === undefined &&
              vehicle.chauffeurDailyPrice === undefined && (
                <Text style={styles.unconfigured}>Rental pricing not listed</Text>
              )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  featuredCard: {
    width: 320,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  imageFrame: {
    height: 190,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  badgeRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 7,
  },
  badgeNavy: {
    backgroundColor: 'rgba(15, 27, 45, 0.88)',
  },
  badgeNavyText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  badgeGold: {
    backgroundColor: 'rgba(201, 162, 39, 0.92)',
  },
  badgeGoldText: {
    color: colors.navy,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  details: {
    padding: 15,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  specifications: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  mileage: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 7,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  priceLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    flexShrink: 1,
  },
  price: {
    color: colors.goldDark,
    fontSize: 14,
    fontWeight: '800',
  },
  rentalPrices: {
    gap: 1,
    marginTop: 3,
  },
  unconfigured: {
    color: colors.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 11,
  },
});
