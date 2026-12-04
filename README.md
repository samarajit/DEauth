# DEauth

**The identity register for the Tree community.** One Discord sign-in, one durable member record, one access key for every connected service.

DEauth is an authentication and member-management server built with Express, MongoDB, Passport, and EJS. It pairs a public identity register with a private member dashboard and an administrator panel for standing, tags, roles, and access.

---

## What it does

- **Discord OAuth2 sign-in.** Reads a handle, avatar, and email. Nothing else.
- **Member records.** Name, handle, discipline, location, website, statement, timezone, and standing.
- **One access key per member.** Header, bearer, or query authentication for external services.
- **Public records.** Every completed member gets a stable page at `/u/:handle` with public fields only.
- **Custody tools.** Suspend and restore accounts, apply verified / whitelisted / blacklisted tags, reassign roles, and grant administrator access. Every ban carries a reason, a date, and the admin who applied it.
- **Access console.** Test your key against the API from the settings page.
- **Demo mode.** Explore the entire interface without MongoDB or Discord credentials.

## Interface

The interface is an editorial layout built on paper, ink, and hairline rules: self-hosted Fraunces and IBM Plex, sharp cards, tree-ring marks, and a register-style public record. There is no Tailwind CDN, no icon font, no external asset service, and no emoji in the product UI. The landing page, member dashboard, onboarding, settings, public records, error pages, and admin panel share a single stylesheet and a set of EJS partials.

The layout is responsive down to small phones, with keyboard focus styles, skip links, reduced-motion support, and labelled form controls throughout.

---

## Quick start (demo mode)

No database, no Discord application, no environment file required.

```bash
npm install
npm run demo
```

Open `http://localhost:3000`.

- `/` is the landing page.
- `/demo` lists the seeded members and the states they demonstrate.
- `samar` is an administrator, `ananya` a verified member, `omchavan` is mid-onboarding, and `arjun` is closed.

Demo data lives in memory (`demo/store.js`) and resets when the process stops. Edits, password changes, key rotation, tags, and bans all work inside the demo.

On Windows, start it with `set DEMO_MODE=true && node server.js` or set `DEMO_MODE=true` in `.env`.

---

## Full setup

### Requirements

- Node.js 18 or newer
- MongoDB 6 or newer (local or Atlas)
- A Discord application for OAuth2 credentials

### Configuration

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port, default `3000` |
| `NODE_ENV` | `development` or `production` |
| `SESSION_SECRET` | Long random string used to sign sessions |
| `MONGODB_URI` | MongoDB connection string |
| `DISCORD_CLIENT_ID` | Discord application client id |
| `DISCORD_CLIENT_SECRET` | Discord application client secret |
| `DISCORD_CALLBACK_URL` | Redirect URI, e.g. `http://localhost:3000/auth/discord/callback` |
| `ADMIN_DISCORD_IDS` | Comma-separated Discord user ids granted admin access on login |
| `APP_URL` | Public URL used in code samples and logs |
| `DEMO_MODE` | `true` to run against the in-memory store |

### Discord

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Under **OAuth2**, add your callback URL as a redirect.
3. Copy the client id and client secret into `.env`.
4. Add your Discord user id to `ADMIN_DISCORD_IDS` to receive administrator access.

### Run

```bash
npm start       # production
npm run dev     # nodemon, development
npm run demo    # in-memory demo workspace
```

Docker users can run `npm run docker:up` to start the app and MongoDB together.

---

## API

All member endpoints accept the key as `X-API-Key`, `Authorization: Bearer <key>`, or `?api_key=`.

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/me` | member key | The caller's record as services receive it |
| `GET` | `/api/access-check` | member key | Whether the caller may use a service, with tags and standing |
| `GET` | `/api/verify/:username` | public | Public standing lookup by handle |
| `GET` | `/api/users` | admin key | Search and filter the register |
| `GET` | `/api/users/:id` | admin key | Inspect one record |
| `GET` | `/api/health` | public | Service status |

```bash
curl http://localhost:3000/api/me \
  -H "X-API-Key: tree_..."
```

Keys are generated on profile completion, visible in **Keys & access**, and rotatable with password confirmation.

---

## Project structure

```
server.js               Express app, sessions, Passport, public routes
config/database.js      MongoDB connection
models/User.js          Mongoose schema, password hashing, API keys, public JSON
middleware/auth.js      Session, profile, admin, and API-key guards
routes/                 auth, dashboard, admin, api
views/                  EJS pages and shared partials
  partials/             head, header, footer, app shell, flash, rings
public/css/app.css      The whole design system, hand-written
public/js/app.js        Navigation, copy, reveal, API console, confirmations
public/fonts/           Self-hosted WOFF2 files and licences
demo/                   In-memory store and model for demo mode
lib/avatar.js           Deterministic SVG avatars for demo records
```

---

## Notes

- Profiles are edited only with the local password set during onboarding.
- Public records expose name, handle, discipline, location, website, statement, tags, and standing. Email, Discord id, password, and API key are never published.
- Sessions last seven days and are stored in MongoDB outside demo mode.
- The API keys in demo mode are not production credentials.

Built by [samar](https://github.com/samarajit).
