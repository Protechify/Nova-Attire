# NOVA attire accounts

## Supabase PostgreSQL and Render

The API now supports PostgreSQL using `pg`. Setting `DATABASE_URL` selects PostgreSQL; local development without it still uses SQLite. Production refuses to start without `DATABASE_URL`, so a deployment cannot silently save accounts to an ephemeral SQLite file.

1. Create/select your Supabase project. In **Connect**, copy the **Session pooler** connection string and fill in the database password. Put it in `DATABASE_URL` on the backend, never in an `EXPO_PUBLIC_` variable. If needed, set `DATABASE_CA_CERT` to the project's trusted PEM certificate. TLS certificate verification stays enabled.
2. Start the API. It creates the private `nova_attire` schema and account tables from `backend/database/schema.sql`. The mobile app does not connect directly to PostgreSQL. This backend uses its own account/password system; these are not Supabase Auth users or PostgreSQL database login roles.
3. Deploy the repository to Render using `backend/render.yaml` (set the Blueprint path to `backend/render.yaml`). It declares a paid Starter Node service, binds to `0.0.0.0`, uses Render's `PORT`, and checks `/health`, including database connectivity. Supply `DATABASE_URL` and optional certificate/email settings through Render secrets. No deployment has been performed by adding these files.
4. Set the app's `EXPO_PUBLIC_API_URL` to the deployed HTTPS API address and restart Expo or rebuild the app. Expo Go on the same Wi-Fi can still use the local API for testing.

Supabase/Render account connections, billing, the actual database URL and the deployed API URL must be supplied before this can run in the cloud. Existing SQLite account records are **not automatically migrated**; preserve the local database and arrange an import before switching existing customers to PostgreSQL.

### Create the owner account

Use server-only `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` variables, then run `npm.cmd run admin:create` against the intended `DATABASE_URL`. You can keep these one-time values in the ignored `ENV/admin.env` file. Remove temporary credential variables from the host after creating the account.

The command creates a separate `admin` application role, hashes the password and requires a change at first login. It refuses to overwrite an existing account or promote it silently. Public registration always creates a customer. `GET /admin/me` requires an authenticated admin; temporary passwords can only be used to change the password or log out. A successful change revokes every session and asks the user to sign in again. The admin website/catalogue editor is still a separate future feature.

Cloudinary uploads and shared orders/measurements are **not implemented by this account migration**. Those records currently remain local. This change covers account storage, admin authorization and deployment preparation only.

The app opens with language selection, then email/password login. Register shows the entire customer form on one page. A successful login opens pickup-location confirmation; confirming the location opens the four-action Home screen.

## Run locally

Use Node.js 24 or newer. The API uses Node's built-in SQLite and crypto modules; no separate database account is needed for local testing.

From the project root, copy `ENV/backend.env.example` to `ENV/backend.env`, then run:

```powershell
Copy-Item ENV/backend.env.example ENV/backend.env
npm.cmd run api
```

In another terminal:

```powershell
npm.cmd start
```

Keep the API terminal running. For Expo Go on a phone, connect the computer and phone to the same Wi-Fi. The app normally uses the Expo development host on port 3001. If needed, copy `ENV/frontend.env.example` to `ENV/frontend.env`, set `EXPO_PUBLIC_API_URL=http://YOUR-PC-WIFI-IP:3001`, and restart Expo. The `ENV/backend.env` example binds the API to `0.0.0.0` so the phone can connect. Allow Node through Windows Firewall on the private network if Windows asks. Android emulator fallback is `http://10.0.2.2:3001`.

Register with your real details and a password of 10–128 characters. The customer ID is a reference number; login uses the registered email and chosen password. Customer profiles and password hashes are saved in `backend/database/data/accounts.sqlite`. Keep this database when restarting the API. Session tokens stay in app memory; reopening the app requires login again.

## Connect password reset email

1. Create a Resend account and verify your sending domain using its DNS instructions.
2. Create a sending API key. Set `RESEND_API_KEY` in `ENV/backend.env`.
3. Set `RESET_EMAIL_FROM=Nova Attire <accounts@your-verified-domain.com>` using your verified sender.
4. Restart `npm.cmd run api`.
5. Open Forgot Password, enter the registered email, and request a code. Enter the emailed 8-digit code and a new password in the app.

The server uses the [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email). Keep the key on the server; do not put it in an `EXPO_PUBLIC_` variable. No SMS service is required for this email-based recovery flow. Without a configured sender and API key, the app explains that recovery is unavailable instead of claiming to send a message.

Codes expire after 10 minutes, can be used once, and allow at most five verification attempts. Changing a password invalidates existing sessions. Tests use a fake email delivery function and never send real email.

## Hosting for a published app

Run `backend/accounts.cjs` on a Node.js server with HTTPS and set `DATABASE_URL` to Supabase PostgreSQL as described above. Configure the email variables on the server. Set the Expo build's `EXPO_PUBLIC_API_URL` to the deployed HTTPS API URL before building the app. Hosting and email credentials have not been created or deployed by this change.

Accounts and profiles live on the API. Measurements and order/transport records currently remain in separate local caches for each customer on that device; they are not synced to a shop dashboard or across devices yet.

## Verify

```powershell
npm.cmd test
npm.cmd run test:workflow
```
