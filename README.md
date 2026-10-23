# Ruvasgod Auto mobile app

A cross-platform Expo Router app for browsing Ruvasgod Auto vehicles for sale and rent.

## Run locally

```bash
npm install
npx expo start
```

## Vehicle API configuration

The app loads inventory from the public `GET /api/vehicles` endpoint. Set
`EXPO_PUBLIC_API_URL` to the backend origin (without the `/api/vehicles` path) in a
local `.env` file before starting Expo:

```dotenv
EXPO_PUBLIC_API_URL=<your-backend-origin>
```

Use the actual backend origin for your environment; no default host is configured.
Restart Expo after changing the variable. If it is missing, the inventory screens
show a configuration error instead of using sample or placeholder vehicles.

The app expects each vehicle to include `availableForSale` and `availableForRent`
boolean fields. It reads vehicle details from `make` (or `brand`), `model`, `year`,
`price`, `currency`, `mileage`, `transmission`, `fuelType`, and `bodyType`. Images
can be provided as URL strings or objects with `url` or `secure_url` properties
inside `images`; only secure HTTPS image URLs are displayed.

For rental listings, configure `selfDriveDailyPrice` and/or
`chauffeurDailyPrice` as positive numeric amounts. The same fields may be nested
under `rentalPrices`. An option without a configured price is not presented as
available; listings without either price are labeled “Rental pricing not listed.”

The endpoint may return a vehicle array directly or under a `vehicles` or `data`
property.

## Validation

```bash
npm run lint
npx tsc --noEmit
npx expo export --platform all
```
