# Open Auth UI

Reusable **frontend** login and register screens extracted from Malaysia Linguistics Lab.

This repository does **not** provide secure authentication by itself. Backend authentication, password hashing, session management, OAuth, CSRF protection, rate limiting, email verification, and production security belong to the integrating application.

**Live Demo:** https://lowjieseng1810.github.io/open-auth-ui/

## Screenshots

Add screenshots under `docs/screenshots/` when available.

## Overview

Drop the screens into a host app and implement an `AuthAdapter` that calls your API.

## Features

- Login and register layouts
- Password show/hide
- Empty-field and mismatch validation
- Error and loading states
- Optional Google button (UI only)
- Responsive, keyboard-accessible forms

## Screens

- `/#/login` — username/email + password
- `/#/register` — username, email, password, confirm password

## Installation

```bash
git clone https://github.com/lowjieseng1810/open-auth-ui.git
cd open-auth-ui
npm install
```

## Quick Start

```bash
npm run dev
```

Demo notes (**DEMO ONLY**):

- Built-in: `demo` / `demopass123`
- After Register, Login with the same username/password on this device
- Login failure: `fail@example.com`
- Register conflict: `taken@example.com`

Accounts are stored in this browser as salted SHA-256 hashes. This is not production authentication.

## Integration

```ts
import { createDemoAdapter, validateLogin, validateRegister } from "./src/lib/auth";

// Replace createDemoAdapter() with fetch() calls to your backend.
```

Do not send secrets from this UI project. There are no API keys in the repo.

## Customization

Edit `src/styles/login.css` and `src/styles/register.css` (extracted). Change brand strings in `src/main.ts`.

## Accessibility

Labels are associated with inputs. Show-password controls use `aria-label`. Submit buttons disable while pending.

## Security considerations

- This is a UI kit, not an auth server.
- The demo adapter stores accounts in `localStorage` as salted SHA-256 hashes, plus a session flag in `sessionStorage`. Passwords are not stored in plain text. This is still not production security.
- CSRF, hashing, real sessions, OAuth, and rate limits must be implemented by you.

## Project structure

```
src/styles/login.css      # extracted
src/styles/register.css   # extracted
src/lib/auth.ts           # new adapter + validation
src/main.ts               # new screen wiring
```

## Development

```bash
npm run typecheck
npm test
```

## Build

```bash
npm run build
npm run preview
```

## Contributing

Keep the project frontend-only unless you are documenting a host-app integration.

## License

MIT. See [LICENSE](LICENSE) and [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

## Origin & Attribution

This UI originated from the authentication interface developed for **Malaysia Linguistics Lab** and was extracted/refactored into a standalone project.

- https://github.com/lowjieseng1810/malaysia-linguistics-lab
- https://malaysialinguisticlab.com/

Extracted: `templates/login.html`, `templates/register.html` structure, `static/css/login.css`, `static/css/register.css`, show-password and mismatch scripts. Refactored: Malaysia product name removed; forms no longer POST to Flask/CSRF. Newly written: Vite demo, `AuthAdapter`, validation helpers, fake demo backend.
