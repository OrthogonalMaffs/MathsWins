# Sign-in, sessions and restore

How a visitor becomes signed in and stays signed in. What a signed-in user may open, and everything about purchases, is in `payment-config.md`. The decisions behind this flow are in PROJECT.md §Access & Purchase Flow.

## Worker endpoints (`cloudflare-worker/worker.js`)
- `POST /auth/google` — verify a Google ID token and return a session token with the user's purchases.
- `GET /auth/session` — validate a session token; return the user and their purchases.
- `POST /request` — email a magic link to an address that has purchases. Limited to three requests per address per hour; the reply is the same whether or not the address has purchases or the limit was hit.
- `GET /verify` — redeem a magic link and return a session in the same response shape as `/auth/google` (`ok, session, user, products, premium`; `name` and `picture` are empty). Returns 503 `retryable` if Stripe is unavailable; the link is already spent, so the user requests a new one.

The purchase endpoints (`/auth/refresh-purchases`, `/auth/upgrade-credit`, `/stripe/webhook`) are described in `payment-config.md`.

## Tokens
- Tokens are HMAC-signed with `HMAC_SECRET`. Every token carries a `typ` claim, and `verifyToken(token, secret, expectedType)` rejects a missing or mismatched one.
- `magic`: emailed restore links. One hour, single use (a hash of each redeemed token is kept in KV under `used:`). Accepted only by `/verify`.
- `session`: signed-in sessions. Thirty days. Accepted only by `/auth/session`, `/auth/refresh-purchases` and `/auth/upgrade-credit`.
- Every session is created by `issueSession()`, whichever way the user signed in.
- **Untyped-session transition:** a token with no `typ` is accepted as a session (never as a magic link) until 14 Jan 2027, so sessions issued before typing was deployed survive. After that date delete `UNTYPED_SESSION_ACCEPTED_UNTIL` and its line in `verifyToken`.

## Worker settings used by sign-in
- `GOOGLE_CLIENT_ID` — the Google OAuth client the ID token must be issued for.
- `HMAC_SECRET` — token signing.
- `RESEND_API_KEY` — sends the magic-link email.
- `RESTORE_KV` — rate-limit counters (`rl:`) and spent magic links (`used:`).
- CORS allows only the site's own origins (`ALLOWED_ORIGINS`).

## Browser side — `auth/mw-auth.js`
- Loaded on every page except the QF closure notice. It adds the site's top bar (`<header id="mw-auth-bar">`: the wordmark, the main navigation, and either "Sign in" or the signed-in email, "My account" and "Sign out"). The bar is in the page flow, not fixed. Its styles are in `/assets/four-signs.css`; the script injects none.
- "Sign in" opens a pop-up (`<dialog id="mw-signin">`) with two ways in: Google's own button, drawn by Google Identity Services inside the pop-up and nowhere else, and "Email me a link", which posts the address to `/request` exactly as the restore page does. The emailed link only reaches an address that has purchases, so a new visitor signs in with Google. `mwAuth.openSignIn()` opens the pop-up; a page reaches it only through a `data-mw-signin` control (below).
- The signed-out bar and the buy-button gate are drawn at page load, without waiting for Google's script. A gated buy section shows "Sign in to buy", which opens the pop-up.
- It calls the Worker at the address in `API_BASE` (which address, and why: PROJECT.md §Technical Stack).
- On sign-in it calls `/auth/google`, stores the session token in localStorage as `mw_session` and the user as `mw_user`, applies the Worker's purchase list (see `payment-config.md`), and reloads the page.
- On each page load it restores the user from `mw_user`, then checks the session with `/auth/session`.
- **Only an HTTP 401 signs the user out.** Any other failure (5xx, network) keeps the session and what was last known. A 401 sign-out notifies auth listeners.
- **Page sign-in controls** belong to `mw-auth.js`. A page marks a control that opens the pop-up with `data-mw-signin`, and blocks shown only in one state with `data-mw-when="signed-out"` or `data-mw-when="signed-in"` (an element inside a signed-in block with `data-mw-user` gets the email, as text). `updateUI()` wires, shows and hides them on every sign-in change; a page that draws a control after load passes it to `mwAuth.wireSignIn(root)`. No page calls `mwAuth.openSignIn` or hides its own sign-in control; `scripts/test-signin-controls.js` checks this.
- Public API for sign-in state: `mwAuth.getUser()`, `mwAuth.isSignedIn()`, `mwAuth.signOut()`, `mwAuth.openSignIn()`, `mwAuth.wireSignIn(root)`, `mwAuth.setSessionFromResponse(data)`, `mwAuth.onAuthChange(fn)` (calls `fn(user)` at once and on every change).

## Restore page — `/restore/`
- Offers a "Sign in" button, which opens the shared pop-up, and a magic link by email. Signed in, the Sign in panel is replaced by "You're signed in" with the address and a My account link.
- The email form posts to `/request`. The emailed link opens `/restore/?token=…`; the page sends the token to `/verify` and hands the response to `mwAuth.setSessionFromResponse()`, so the user ends up signed in exactly as with Google.

## Account page — `/account/`
- Signed out: a sign-in prompt and nothing else.
- Signed out: the prompt's button opens the shared pop-up.
- "Carry on where you left off": a lesson page calls `mwAuth.noteModule(slug, n, title)` when a module is open; `mw-auth.js` keeps the note for a signed-in visitor (`mw_resume`, this browser only) and removes it when the session ends. The account page asks `mwAuth.lastModule()`, which returns it only for a real module that `canOpen()` still allows. Neither page touches storage itself.
- Signed in: the email signed in with, beside a receipt of what is owned (each course and its tier, and the number of modules open, counted from `pricing.js`), then the purchase sections described in `payment-config.md`. Every price on the page comes from `pricing.js` or from the Worker's upgrade-credit answer.
