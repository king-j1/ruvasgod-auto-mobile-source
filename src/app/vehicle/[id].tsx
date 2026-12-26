import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import {
  createElement,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from 'react';
import {
  Platform,
  Pressable,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useVehicles } from '@/hooks/use-vehicles';
import {
  formatVehiclePrice,
  vehicleImageUrls,
  vehicleTitle,
} from '@/lib/vehicles';

const colors = Colors.light;
const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
const webDateInputStyle: CSSProperties = {
  boxSizing: 'border-box',
  width: '100%',
  height: 44,
  marginTop: 6,
  padding: '0 10px',
  border: `1px solid ${colors.border}`,
  borderRadius: 9,
  backgroundColor: colors.white,
  color: colors.text,
  fontSize: 14,
};

type RentalType = 'self_drive' | 'chauffeur_driven';
type RentalDateField = 'start' | 'end';
type BookingNotice = { type: 'success' | 'error' | 'info'; text: string };

type ApiResponse = {
  success?: boolean;
  message?: string;
  code?: string;
  verificationStatus?: string;
  available?: boolean;
  reason?: string;
  verification?: { status?: string } | null;
  booking?: {
    _id?: string;
    status?: string;
    paymentStatus?: string;
  };
};

async function requestApi(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<ApiResponse> {
  if (!API_URL) {
    throw new Error('The API URL is not configured.');
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const payload: unknown = await response.json().catch(() => null);
  const data =
    payload && typeof payload === 'object' && !Array.isArray(payload)
      ? (payload as ApiResponse)
      : {};

  if (!response.ok || data.success === false) {
    const error = new Error(
      data.message || `Request failed with HTTP ${response.status}.`,
    );
    Object.assign(error, { code: data.code });
    throw error;
  }

  return data;
}

function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function toDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function nextDateOnly(value: string): string {
  const date = fromDateOnly(value);
  date.setDate(date.getDate() + 1);
  return toDateOnly(date);
}

function formatDateOnly(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function todayDateOnly(): string {
  return toDateOnly(new Date());
}

function createDateInput(
  field: RentalDateField,
  value: string,
  minimumDate: string,
  onChange: (field: RentalDateField, value: string) => void,
) {
  const label = field === 'start' ? 'Rental start date' : 'Rental end date';
  return createElement('input', {
    type: 'date',
    'aria-label': label,
    value,
    min: minimumDate,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      onChange(field, event.currentTarget.value);
    },
    style: webDateInputStyle,
  });
}

function VehiclePhotoGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const galleryRef = useRef<ScrollView>(null);
  const [galleryWidth, setGalleryWidth] = useState(0);
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  function goToPhoto(index: number) {
    const nextIndex = Math.max(0, Math.min(index, images.length - 1));
    setCurrentPhoto(nextIndex);
    galleryRef.current?.scrollTo({
      x: galleryWidth * nextIndex,
      animated: true,
    });
  }

  function handleScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const pageWidth = event.nativeEvent.layoutMeasurement.width;
    if (pageWidth > 0) {
      setCurrentPhoto(Math.round(event.nativeEvent.contentOffset.x / pageWidth));
    }
  }

  return (
    <View
      style={styles.imageGallery}
      onLayout={(event) => setGalleryWidth(event.nativeEvent.layout.width)}
    >
      {images.length > 0 ? (
        <>
          <ScrollView
            ref={galleryRef}
            horizontal
            pagingEnabled
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScrollEnd}
          >
            {images.map((imageUrl, index) => (
              <View
                key={`${imageUrl}-${index}`}
                style={[styles.imageSlide, galleryWidth > 0 && { width: galleryWidth }]}
              >
                {failedImages.has(imageUrl) ? (
                  <View style={styles.photoUnavailable}>
                    <Text style={styles.noImageText}>Photo could not be loaded</Text>
                  </View>
                ) : (
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.image}
                    contentFit="cover"
                    transition={150}
                    accessibilityLabel={`${title}, photo ${index + 1} of ${images.length}`}
                    onError={() => {
                      setFailedImages((previous) => new Set(previous).add(imageUrl));
                    }}
                  />
                )}
              </View>
            ))}
          </ScrollView>
          {images.length > 1 && (
            <View style={styles.galleryNavigation}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous vehicle photo"
                disabled={currentPhoto === 0}
                onPress={() => goToPhoto(currentPhoto - 1)}
                style={styles.galleryArrow}
              >
                <Text style={styles.galleryArrowText}>‹</Text>
              </Pressable>
              <Text accessibilityLiveRegion="polite" style={styles.galleryCounter}>
                {currentPhoto + 1} / {images.length}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next vehicle photo"
                disabled={currentPhoto === images.length - 1}
                onPress={() => goToPhoto(currentPhoto + 1)}
                style={styles.galleryArrow}
              >
                <Text style={styles.galleryArrowText}>›</Text>
              </Pressable>
            </View>
          )}
        </>
      ) : (
        <View style={styles.noImage}>
          <Text style={styles.noImageText}>Image not available</Text>
        </View>
      )}
    </View>
  );
}

export default function VehicleDetailsScreen() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const { token, user, loading: authLoading } = useAuth();
  const { vehicles, loading, error } = useVehicles();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeDateField, setActiveDateField] = useState<RentalDateField | null>(null);
  const [rentalType, setRentalType] = useState<RentalType>('self_drive');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingNotice, setBookingNotice] = useState<BookingNotice | null>(null);
  const [verificationRequired, setVerificationRequired] = useState(false);
  const vehicle = vehicles.find((item) => item.id === id);
  const imageUrls = vehicle ? vehicleImageUrls(vehicle) : [];
  const selectedDailyRate =
    rentalType === 'self_drive'
      ? vehicle?.selfDriveDailyPrice
      : vehicle?.chauffeurDailyPrice;
  const rentalDays =
    isValidDateOnly(startDate) && isValidDateOnly(endDate)
      ? Math.ceil(
          (new Date(`${endDate}T00:00:00.000Z`).getTime() -
            new Date(`${startDate}T00:00:00.000Z`).getTime()) /
            86_400_000,
        )
      : 0;
  const minimumEndDate = startDate
    ? nextDateOnly(startDate)
    : nextDateOnly(todayDateOnly());

  function updateRentalDate(field: RentalDateField, value: string) {
    if (!isValidDateOnly(value)) {
      setBookingNotice({ type: 'error', text: 'Choose a valid date.' });
      return;
    }
    if (value < todayDateOnly()) {
      setBookingNotice({ type: 'error', text: 'Rental dates cannot be in the past.' });
      return;
    }

    if (field === 'start') {
      setStartDate(value);
      if (endDate && endDate <= value) {
        setEndDate(nextDateOnly(value));
      }
    } else {
      if (value < minimumEndDate) {
        setBookingNotice({ type: 'error', text: 'The end date must be after the start date.' });
        return;
      }
      setEndDate(value);
    }

    setBookingNotice(null);
  }

  function openRentalDatePicker(field: RentalDateField) {
    setBookingNotice(null);
    if (Platform.OS === 'android') {
      const minimumDate = fromDateOnly(
        field === 'start' ? todayDateOnly() : minimumEndDate,
      );
      const selectedDate = field === 'start' ? startDate : endDate;
      DateTimePickerAndroid.open({
        value:
          selectedDate && selectedDate >= toDateOnly(minimumDate)
            ? fromDateOnly(selectedDate)
            : minimumDate,
        mode: 'date',
        minimumDate,
        onValueChange: (_event, date) => {
          updateRentalDate(field, toDateOnly(date));
        },
      });
    } else {
      setActiveDateField(field);
    }
  }

  function renderRentalDateField(field: RentalDateField, label: string) {
    const value = field === 'start' ? startDate : endDate;
    const minimumDate = field === 'start' ? todayDateOnly() : minimumEndDate;
    const minimumDateValue = fromDateOnly(minimumDate);
    const pickerValue =
      value && value >= minimumDate ? fromDateOnly(value) : minimumDateValue;

    return (
      <View style={styles.dateField}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {Platform.OS === 'web' ? (
          createDateInput(field, value, minimumDate, updateRentalDate)
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${value ? formatDateOnly(value) : 'not selected'}. Open calendar.`}
            onPress={() => openRentalDatePicker(field)}
            style={styles.dateInputButton}
          >
            <Text style={styles.dateInputValue}>
              {value ? formatDateOnly(value) : 'Select date'}
            </Text>
            <Text accessibilityElementsHidden style={styles.calendarIcon}>📅</Text>
          </Pressable>
        )}
        {Platform.OS === 'ios' && activeDateField === field && (
          <DateTimePicker
            value={pickerValue}
            mode="date"
            display="compact"
            minimumDate={minimumDateValue}
            onValueChange={(_event, date) => {
              updateRentalDate(field, toDateOnly(date));
              setActiveDateField(null);
            }}
            onDismiss={() => setActiveDateField(null)}
          />
        )}
      </View>
    );
  }

  async function handleRentalBooking() {
    if (bookingSubmitting) return;

    setBookingNotice(null);
    setVerificationRequired(false);

    if (authLoading) {
      setBookingNotice({ type: 'info', text: 'Checking your sign-in status. Please try again shortly.' });
      return;
    }

    if (!token) {
      setBookingNotice({ type: 'info', text: 'Please sign in before requesting a rental booking.' });
      router.push('/login');
      return;
    }

    if (user?.role && user.role !== 'customer') {
      setBookingNotice({ type: 'error', text: 'Rental bookings are available to customer accounts only.' });
      return;
    }

    if (!isValidDateOnly(startDate) || !isValidDateOnly(endDate)) {
      setBookingNotice({ type: 'error', text: 'Enter valid start and end dates in YYYY-MM-DD format.' });
      return;
    }

    if (startDate < todayDateOnly()) {
      setBookingNotice({ type: 'error', text: 'The rental start date cannot be in the past.' });
      return;
    }

    if (rentalDays <= 0) {
      setBookingNotice({ type: 'error', text: 'The rental end date must be after the start date.' });
      return;
    }

    if (!selectedDailyRate || selectedDailyRate <= 0) {
      setBookingNotice({ type: 'error', text: 'Pricing is not configured for the selected rental type.' });
      return;
    }

    setBookingSubmitting(true);

    try {
      const verificationData = await requestApi(
        '/api/customer-verifications/me',
        token,
      );
      const verificationStatus = verificationData.verification?.status;

      if (verificationStatus !== 'approved') {
        setVerificationRequired(true);
        setBookingNotice({
          type: 'info',
          text: verificationStatus
            ? `Customer verification must be approved before booking. Current status: ${verificationStatus.replaceAll('_', ' ')}.`
            : 'Submit your customer verification documents and wait for approval before booking.',
        });
        return;
      }

      const availability = await requestApi(
        `/api/bookings/availability/${encodeURIComponent(id)}?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`,
        token,
      );

      if (availability.available !== true) {
        setBookingNotice({
          type: 'info',
          text: availability.reason || 'This vehicle is unavailable for those dates. Choose another date range.',
        });
        return;
      }

      const bookingData = await requestApi('/api/bookings', token, {
        method: 'POST',
        body: JSON.stringify({
          vehicleId: id,
          startDate,
          endDate,
          rentalType,
        }),
      });
      const booking = bookingData.booking;

      if (bookingData.success !== true || !booking?._id) {
        throw new Error('The server did not confirm creation of the rental booking.');
      }

      setBookingNotice({
        type: 'success',
        text: `Booking request created. Reference: ${booking._id}. Status: ${booking.status ?? 'pending'}; payment: ${booking.paymentStatus ?? 'unpaid'}. This is not a confirmed or paid rental.`,
      });
    } catch (err) {
      const requestError = err as Error & {
        code?: string;
      };

      if (requestError.code === 'CUSTOMER_VERIFICATION_REQUIRED') {
        setVerificationRequired(true);
        setBookingNotice({
          type: 'info',
          text: requestError.message,
        });
      } else {
        setBookingNotice({
          type: 'error',
          text: requestError.message || 'Unable to create the rental booking.',
        });
      }
    } finally {
      setBookingSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.back}>‹  Back to vehicles</Text>
        </Pressable>

        {loading ? (
          <Text style={styles.message}>Loading vehicle details…</Text>
        ) : error ? (
          <Text style={styles.message}>Could not load vehicle: {error}</Text>
        ) : !vehicle ? (
          <Text style={styles.message}>This vehicle could not be found.</Text>
        ) : (
          <View style={styles.card}>
            <VehiclePhotoGallery images={imageUrls} title={vehicleTitle(vehicle)} />

            <View style={styles.details}>
              <Text style={styles.title}>{vehicleTitle(vehicle)}</Text>
              <Text style={styles.specs}>
                {[vehicle.bodyType, vehicle.fuelType, vehicle.transmission]
                  .filter(Boolean).join(' · ') || 'Vehicle details'}
              </Text>

              {vehicle.mileage !== undefined && (
                <Text style={styles.info}>
                  Mileage: {new Intl.NumberFormat('en-US').format(vehicle.mileage)}
                </Text>
              )}

              {vehicle.availableForSale && (
                <Text style={styles.price}>
                  Sale price: {vehicle.price !== undefined
                    ? formatVehiclePrice(vehicle.price, vehicle.currency)
                    : 'Contact us for pricing'}
                </Text>
              )}

              {vehicle.availableForRent && (
                <View>
                  <Text style={styles.section}>Rental rates</Text>
                  <Text style={styles.info}>
                    Self-drive / day: {vehicle.selfDriveDailyPrice !== undefined
                      ? formatVehiclePrice(vehicle.selfDriveDailyPrice, vehicle.currency)
                      : 'Not listed'}
                  </Text>
                  <Text style={styles.info}>
                    Chauffeur / day: {vehicle.chauffeurDailyPrice !== undefined
                      ? formatVehiclePrice(vehicle.chauffeurDailyPrice, vehicle.currency)
                      : 'Not listed'}
                  </Text>
                </View>
              )}

              {vehicle.description ? (
                <Text style={styles.description}>{vehicle.description}</Text>
              ) : null}

              {vehicle.availableForRent && (
                <View style={styles.rentalSection}>
                  <Text style={styles.section}>Request a rental</Text>
                  <Text style={styles.info}>
                    Select your dates and rental type. Availability and verification will be checked with the server before a booking is created.
                  </Text>

                  <View style={styles.dateRow}>
                    {renderRentalDateField('start', 'Start date')}
                    {renderRentalDateField('end', 'End date')}
                  </View>

                  <Text style={styles.fieldLabel}>Rental type</Text>
                  <View style={styles.rentalTypeRow}>
                    {([
                      ['self_drive', 'Self-drive', vehicle.selfDriveDailyPrice],
                      ['chauffeur_driven', 'Chauffeur', vehicle.chauffeurDailyPrice],
                    ] as const).map(([type, label, rate]) => (
                      <Pressable
                        key={type}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: rentalType === type }}
                        onPress={() => {
                          setRentalType(type);
                          setBookingNotice(null);
                        }}
                        style={[
                          styles.rentalTypeOption,
                          rentalType === type && styles.rentalTypeSelected,
                        ]}
                      >
                        <Text style={styles.rentalTypeLabel}>{label}</Text>
                        <Text style={styles.rateText}>
                          {rate !== undefined
                            ? `${formatVehiclePrice(rate, vehicle.currency)} / day`
                            : 'Rate not listed'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  {rentalDays > 0 && selectedDailyRate ? (
                    <Text style={styles.estimate}>
                      Estimated total: {formatVehiclePrice(rentalDays * selectedDailyRate, vehicle.currency)} for {rentalDays} {rentalDays === 1 ? 'day' : 'days'}
                    </Text>
                  ) : null}

                  {bookingNotice && (
                    <View
                      accessibilityLiveRegion="polite"
                      style={[
                        styles.notice,
                        bookingNotice.type === 'success' && styles.noticeSuccess,
                        bookingNotice.type === 'error' && styles.noticeError,
                      ]}
                    >
                      <Text style={styles.noticeText}>{bookingNotice.text}</Text>
                      {verificationRequired && (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => router.push('/verification')}
                          style={styles.verificationLink}
                        >
                          <Text style={styles.verificationLinkText}>
                            Open customer verification
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  )}

                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: bookingSubmitting || authLoading }}
                    disabled={bookingSubmitting || authLoading}
                    onPress={() => void handleRentalBooking()}
                    style={[
                      styles.button,
                      (bookingSubmitting || authLoading) && styles.buttonDisabled,
                    ]}
                  >
                    <Text style={styles.buttonText}>
                      {bookingSubmitting
                        ? 'Checking and requesting booking…'
                        : token
                          ? 'Check availability & request booking'
                          : 'Sign in to request a rental'}
                    </Text>
                  </Pressable>
                </View>
              )}

              <Pressable
                style={styles.button}
                onPress={() => router.replace(mode === 'rent' ? '/rent' : mode === 'sale' ? '/buy' : '/explore')}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>
                  {mode === 'rent' ? 'Back to rentals' : mode === 'sale' ? 'Back to cars for sale' : 'Browse vehicles'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, width: '100%', maxWidth: 900, alignSelf: 'center', paddingBottom: 36 },
  back: { color: colors.goldDark, fontSize: 16, fontWeight: '800', marginBottom: 18 },
  card: { backgroundColor: colors.white, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, shadowColor: colors.navy, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 18, elevation: 4 },
  imageGallery: { height: 280, backgroundColor: colors.surface },
  imageSlide: { height: '100%', backgroundColor: colors.surface },
  image: { width: '100%', height: '100%', backgroundColor: colors.surface },
  noImage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  noImageText: { color: colors.textSecondary, fontSize: 13 },
  photoUnavailable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  galleryNavigation: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: '#00000099',
  },
  galleryArrow: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryArrowText: { color: colors.white, fontSize: 25, lineHeight: 28 },
  galleryCounter: { color: colors.white, fontSize: 13, fontWeight: '700' },
  details: { padding: 20, gap: 10 },
  title: { color: colors.text, fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  specs: { color: colors.textSecondary, fontSize: 14 },
  info: { color: colors.text, fontSize: 14, lineHeight: 22 },
  price: { color: colors.goldDark, fontSize: 18, fontWeight: '800', marginTop: 8 },
  section: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 12 },
  description: { color: colors.textSecondary, fontSize: 14, lineHeight: 22, marginTop: 8 },
  rentalSection: {
    gap: 10,
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.35)',
    backgroundColor: '#FBF7EC',
  },
  dateRow: { flexDirection: 'row', gap: 10 },
  dateField: { flex: 1, minWidth: 0 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: '700' },
  dateInputButton: {
    minHeight: 44,
    marginTop: 6,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateInputValue: {
    color: colors.text,
    fontSize: 14,
  },
  calendarIcon: { fontSize: 17 },
  rentalTypeRow: { flexDirection: 'row', gap: 10 },
  rentalTypeOption: {
    flex: 1,
    minWidth: 0,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  rentalTypeSelected: {
    borderColor: colors.gold,
    backgroundColor: '#F6EED8',
  },
  rentalTypeLabel: { color: colors.text, fontSize: 13, fontWeight: '800' },
  rateText: { color: colors.textSecondary, fontSize: 11, marginTop: 4 },
  estimate: { color: colors.goldDark, fontSize: 14, fontWeight: '800' },
  notice: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8D9B8',
    backgroundColor: '#FAF5E9',
  },
  noticeSuccess: { borderColor: '#B7D9C3', backgroundColor: '#F0F8F2' },
  noticeError: { borderColor: '#E7B8B4', backgroundColor: '#FFF4F2' },
  noticeText: { color: colors.text, fontSize: 13, lineHeight: 19 },
  verificationLink: { alignSelf: 'flex-start', marginTop: 8 },
  verificationLinkText: { color: colors.goldDark, fontSize: 13, fontWeight: '800' },
  buttonDisabled: { opacity: 0.6 },
  message: { color: colors.text, fontSize: 16, paddingVertical: 24 },
  button: { backgroundColor: colors.navy, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 16 },
  buttonText: { color: colors.goldLight, fontSize: 15, fontWeight: '800' },
});
