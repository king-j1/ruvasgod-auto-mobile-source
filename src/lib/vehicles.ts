export type VehicleImage = string | { url?: string; secure_url?: string };

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year?: number;
  price?: number;
  currency?: string;
  mileage?: number;
  transmission?: string;
  fuelType?: string;
  bodyType?: string;
  images: VehicleImage[];
  availableForSale: boolean;
  availableForRent: boolean;
  selfDriveDailyPrice?: number;
  chauffeurDailyPrice?: number;
};

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) {
    return undefined;
  }
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function optionalPrice(value: unknown): number | undefined {
  const price = optionalNumber(value);
  return price !== undefined && price > 0 ? price : undefined;
}

function imageList(record: UnknownRecord): VehicleImage[] {
  const images = record.images;
  const candidates = Array.isArray(images)
    ? images
    : asRecord(images)
      ? [images]
      : [record.imageUrl, record.image];
  return candidates.filter(
    (image): image is VehicleImage =>
      typeof image === 'string' ||
      (asRecord(image) !== undefined &&
        (typeof asRecord(image)?.url === 'string' ||
          typeof asRecord(image)?.secure_url === 'string'))
  );
}

function normalizeVehicle(value: unknown, index: number): Vehicle | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const id =
    optionalString(record.id) ??
    optionalString(record._id) ??
    optionalString(record.slug) ??
    `vehicle-${index}`;
  const make = optionalString(record.make) ?? optionalString(record.brand) ?? '';
  const model = optionalString(record.model) ?? '';
  const year = optionalNumber(record.year);
  const rentalPrices = asRecord(record.rentalPrices);

  return {
    id,
    make,
    model,
    year,
    price: optionalPrice(record.price),
    currency: optionalString(record.currency),
    mileage: optionalNumber(record.mileage),
    transmission: optionalString(record.transmission),
    fuelType: optionalString(record.fuelType),
    bodyType: optionalString(record.bodyType),
    images: imageList(record),
    availableForSale: record.availableForSale === true,
    availableForRent: record.availableForRent === true,
    selfDriveDailyPrice:
      optionalPrice(record.selfDriveDailyPrice) ??
      optionalPrice(record.rentalPricePerDay) ??
      optionalPrice(rentalPrices?.selfDriveDailyPrice),
    chauffeurDailyPrice:
      optionalPrice(record.chauffeurDailyPrice) ??
      optionalPrice(record.chauffeurPricePerDay) ??
      optionalPrice(rentalPrices?.chauffeurDailyPrice),
  };
}

export function parseVehicles(payload: unknown): Vehicle[] {
  const root = asRecord(payload);
  const data = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.vehicles)
      ? root.vehicles
      : Array.isArray(root?.data)
        ? root.data
        : undefined;

  if (!data) {
    throw new Error('The vehicle service returned an unsupported response.');
  }

  return data
    .map((vehicle, index) => normalizeVehicle(vehicle, index))
    .filter((vehicle): vehicle is Vehicle => vehicle !== undefined);
}

export function vehicleImageUrl(vehicle: Vehicle): string | undefined {
  return vehicleImageUrls(vehicle)[0];
}

export function vehicleImageUrls(vehicle: Vehicle): string[] {
  return [
    ...new Set(
      vehicle.images
        .map((image) => (typeof image === 'string' ? image : image.secure_url ?? image.url))
        .filter((url): url is string => url?.startsWith('https://') === true)
    ),
  ];
}

export function vehicleTitle(vehicle: Vehicle): string {
  return [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(' ') || 'Vehicle';
}

export function vehicleMatchesSearch(vehicle: Vehicle, query: string): boolean {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return true;

  return [
    vehicle.make,
    vehicle.model,
    vehicle.year?.toString(),
    vehicle.bodyType,
    vehicle.fuelType,
    vehicle.transmission,
  ]
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase()
    .includes(normalizedQuery);
}

export function formatVehiclePrice(amount: number, currency?: string): string {
  if (currency && /^[A-Z]{3}$/.test(currency)) {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)}`;
    }
  }
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount);
}
