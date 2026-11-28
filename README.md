# NOVA attire

The project has three main folders:

```text
frontend/             Expo / React Native customer app
  app/                Routes
  components/         Screens and reusable UI
  constants/          Theme, fonts, Tamil/English translations
  services/           API client and client-side helpers
  store/              Customer state and local caches
  data/               Catalogue and measurement definitions
  assets/             App images and icons
  design-references/  Original design references
  tests/              Frontend workflow and screen tests
backend/              Node.js account API
  accounts.cjs        Registration, login, profile and password endpoints
  postgres.cjs        Supabase/PostgreSQL connection adapter
  create-admin.cjs    One-time owner account setup
  database/           SQL schema and local database data
  tests/              API tests
  render.yaml         Backend hosting configuration
ENV/                  Frontend, backend and admin configuration
```

The root `package.json` provides convenience commands. Git and editor/agent metadata remain at the repository root.

## Install and run

Use Node.js 24 or newer. From this folder:

```powershell
npm.cmd run setup
```

Start the backend in one terminal:

```powershell
npm.cmd run api
```

Start the app in another terminal:

```powershell
npm.cmd start
```

For Expo Go, keep the phone and computer on the same Wi-Fi. If necessary, set `EXPO_PUBLIC_API_URL=http://YOUR-PC-WIFI-IP:3001` in `ENV/frontend.env`, then restart Expo. For a deployed app, use the hosted HTTPS backend URL instead.

You can also work inside each folder: `cd frontend; npm.cmd start` or `cd backend; npm.cmd start`.

## Configuration and database

See [ENV/README.md](ENV/README.md) for configuration and [backend/README.md](backend/README.md) for the API and deployment setup. Actual environment values and local database files are ignored by Git. Do not put backend secrets in frontend configuration.

The backend source runs here locally or on your own Node.js host. Supabase hosts PostgreSQL data; it does not replace this backend. Without `DATABASE_URL`, development uses the preserved SQLite database at `backend/database/data/accounts.sqlite`. Production requires PostgreSQL. Cloudinary uploads, hosted deployment, shared orders and the owner website still require integration.

## Checks

```powershell
npm.cmd test
npm.cmd run export:android
```

The Android export is written to `frontend/dist`. Admin creation is available through `npm.cmd run admin:create` after the intended PostgreSQL database is configured.

## Review the normal app UI locally

Start Expo with `npm.cmd start`, or `npm.cmd start -- --offline` if Expo's service is unavailable. Choose Tamil or English, tap **Get started**, then tap **Login** without filling the fields. Select a customer location and address within 20 km of Patteswaram and confirm to open Home. Local UI access is enabled by default, including direct `npx expo start` inside `frontend` without an environment file. Production still requires a real account.

There are no preview buttons, banners, screen shortcuts or generated customer/order/measurement/cart records. The isolated `LOCAL-UI-REVIEW` namespace starts empty. Only details and records entered while testing are retained, separately from real accounts. Profile edits stay on this device until backend integration. Set the flag to `false` and restart Expo to test real authentication.

**New Order ? Shop for Men ? Shirt/Pant** opens existing product lists; **Tailoring** opens pickup booking. **Shop for Women ? Ready-made/Tailoring** opens the collection/category screens. Women's products and tailoring designs remain empty until owner content is added; custom requests remain available. The admin editor is deferred.

## Measurements during pickup

My Measurements and tailoring booking include **Take measurements during pickup**. Selecting it hides manual measurement fields and saves the requirement as pending. Existing saved measurements are preserved. The booking still requires contact details, address, date and time; the same visit covers measurement and fabric collection. Without the checkbox, valid saved/manual measurements are required. Orders display the pending requirement and a measurement-recording stage before tailoring. Final delivery is not used for initial measurements.

Staff recording and live status updates remain part of the future backend/admin integration; the customer app does not invent measurements or advance order progress automatically.

## Patteswaram service area

The service circle is fixed at the Patteswaram village pin, **10.92503, 79.34468**, using the [mapped village location](https://mapcarta.com/N10683455049) (OpenStreetMap node 10683455049). No exact shop pin has been supplied; update `frontend/services/locationValidation.js` when it is available.

Coverage is an inclusive **20 km straight-line radius**, calculated from coordinates. Address keywords never grant eligibility. The map initially centres on Patteswaram but does not select it as the customer's address. Customers must tap/drag a pin, choose a search result or use GPS, enter their address and explicitly confirm. GPS denial leaves manual map/search available.

Every login, including local blank Login, opens the location gate. Saved customer locations are restored for confirmation and reused by checkout and pickup/measurement bookings. Order submission does not discard the selected location. Changing a transport address requires selecting a matching pin. Map tiles and address search require internet access even if the Expo server runs with `--offline`.
