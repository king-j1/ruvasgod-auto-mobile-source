# Project memory

## Product intent & audience

- Expo/React Native app for a luxury car dealership/rental service: buy, rent, explore vehicles; includes GPS tracking, user verification, and auth flows (login, register, forgot/reset password).

## Brand personality & voice

- Luxury/premium feel: deep navy + gold accent palette, ivory secondary background, "glassmorphism" frosted cards, gold buttons/borders, showroom imagery.

## Visual design & UX direction

- Palette: deep navy primary, gold accents, ivory backgrounds, white cards with soft shadows, red for error banners.
- Typography/layout: gold eyebrow lines, bold navy header bands, brand lettering in headers.
- Patterns established:
  - Splash: navy background with gold logo (matches app icon).
  - Auth screens: full-bleed showroom photo + navy veil + frosted dark-navy glass card.
  - Home hero: large photo with navy overlay, floating white search card.
  - Vehicle cards: FOR SALE / FOR RENT badges (navy/gold chips), soft shadows, press-down tap effect.
  - Vehicle detail: large photo gallery, gold-tinted rental booking panel, navy action buttons with gold text.
  - GPS map: ivory tones, gold route line, navy location markers.
- Two hero/auth photos load from a free stock-photo service (require internet); user may prefer bundled images.

## Decisions, constraints & rationale

- RN version's types don't recognize `absoluteFillObject`; use explicit fills in touched files.
- Bottom tab bar: unselected label color API unsupported in this RN version — falls back to default on Android (known limitation, gold-on-navy selected state).
- Auth/business logic (sign-in, registration, password reset, booking) deliberately untouched by redesign.
- Pre-existing type warnings in original code were left as-is; only new ones fixed.

## Open questions & assumptions

- Should remote stock hero photos be replaced with bundled local images? (awaiting user preference)
- Exact unselected tab label styling desired on Android?