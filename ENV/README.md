# Environment configuration

| File | Purpose |
| --- | --- |
| `frontend.env` | Public app configuration, such as `EXPO_PUBLIC_API_URL` |
| `backend.env` | Server port, PostgreSQL connection and email service secrets |
| `admin.env` | One-time owner email, name and temporary password |
| `frontend.env.example` | Safe template for app configuration |
| `backend.env.example` | Safe template for backend configuration |

Actual `*.env` files in this folder are ignored by Git. The examples contain no credentials. Existing local backend and staged admin configuration were moved here without changing their values.

For a fresh checkout, copy the templates only if the actual files do not already exist:

```powershell
Copy-Item ENV/frontend.env.example ENV/frontend.env
Copy-Item ENV/backend.env.example ENV/backend.env
```

The frontend loads **only** `frontend.env`. Its Expo launcher disables implicit `.env` loading. Never place `DATABASE_URL`, a database password, or a Cloudinary API secret in that file or in `EXPO_PUBLIC_` variables.

Local Expo development enables the temporary Login shortcut by default, even when started directly with `npx expo start` and no environment file. Empty fields open location confirmation; Home opens only after the customer confirms an address and a pin within 20 km of Patteswaram. Set `EXPO_PUBLIC_UI_REVIEW=false` through the configured launcher and restart Expo to test real login. Production builds always require authentication.

The backend starts with `backend.env`; admin creation additionally reads `admin.env`. Environment files are local configuration, not a database. On Render, supply secrets through the host's environment settings. On EAS, configure public app variables in the build environment; private backend files stay outside the frontend project.

Generating the staged admin password does not create a hosted account. The PostgreSQL database must be connected before running the admin creation command.
