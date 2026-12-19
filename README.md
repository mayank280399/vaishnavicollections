# Vaishnavi Collections

## Environment configuration

Set the canonical site origin using `SITE_URL`. The value must include the protocol and must not include a trailing path.

- Local development: `SITE_URL=http://localhost:3000`
- Vercel Preview: leave `SITE_URL` unset to use the deployment's `VERCEL_URL`, or set a dedicated staging origin.
- Vercel Production: set `SITE_URL` to the verified live custom-domain origin.

The application uses this value for metadata, structured data, robots.txt, sitemap.xml, and canonical-origin redirects. Configure it separately for each Vercel environment. Do not commit production domains, credentials, or secrets to source control.

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

## Razorpay checkout configuration

Configure these server-side environment variables in your local environment and Vercel project settings:

- `RAZORPAY_KEY_ID` — public checkout key ID from Razorpay.
- `RAZORPAY_KEY_SECRET` — private API/signature secret. Never expose this with a `NEXT_PUBLIC_` prefix.
- `RAZORPAY_WEBHOOK_SECRET` — webhook secret configured for the webhook endpoint below.

The order page creates a Razorpay order from the order total stored in Supabase. The browser callback is not treated as proof of payment: the verification endpoint checks the signature, fetches the payment from Razorpay, confirms the amount and currency, and only then updates the order to `PAID`.

Configure the Razorpay webhook URL for each environment as `<SITE_URL>/api/razorpay/webhook`. For Preview deployments, use the preview deployment's URL if a dedicated staging origin is not configured.

Subscribe to the `payment.captured` event and set the webhook secret to the same value as `RAZORPAY_WEBHOOK_SECRET`. Add the environment variables to Vercel before testing. Start in Razorpay Test Mode, complete a successful payment and a failed/cancelled payment, then configure Live Mode keys only when the test flow has passed.

Do not commit real API keys or webhook secrets to Git.


## Transactional email configuration

Supabase Auth emails (signup confirmation, password recovery, and email changes) are delivered by the Custom SMTP provider configured in Supabase Authentication settings. The app uses Resend's HTTP API for order-related transactional emails; this keeps SMTP credentials out of application code and uses the same verified sender domain.

Set these server-only environment variables in local development and the Vercel environments:

- `RESEND_API_KEY` — Resend API key for transactional messages.
- `RESEND_FROM_EMAIL` — verified sender address on the Resend domain.
- `RESEND_FROM_NAME` — optional sender display name (defaults to Vaishnavi Collections).
- `ORDER_ADMIN_EMAILS` — optional comma-separated administrator inboxes. Emails for users with ADMIN or OWNER roles are also resolved from Supabase Auth.

Do not use a `NEXT_PUBLIC_` prefix for these values and never commit credentials. Configure the same verified sender identity in Resend and Supabase Custom SMTP. Order email failures are logged and do not roll back a payment or order. Test registration confirmation, login, password recovery, paid checkout, webhook payment capture, and admin status changes in a Preview deployment before production.

## Supabase Auth email / Custom SMTP setup

The application intentionally keeps the existing email-OTP registration experience. Do not replace the registration flow with a confirmation-link-only template unless the UI is changed and tested at the same time.

### Supabase Dashboard

1. Open **Authentication → SMTP Settings** and enable Custom SMTP using the SMTP host, port, username, and password supplied by the verified Resend domain.
2. Use the verified sender address and sender name consistently with the Resend API configuration.
3. Under **Authentication → URL Configuration**, set the production Site URL to `https://vaishnavicollections.co.in`. Add local and Vercel Preview callback/reset URLs to the Redirect URLs allow-list.
4. Keep email confirmation enabled if customer registration must require email verification.

### Auth email templates

Use the following template behaviour so the existing application and Supabase settings agree:

**Confirm signup (6-digit OTP)** — the application calls `signUp()`, `verifyOtp({ type: "signup" })`, and `resend({ type: "signup" })`. The email template must display the token, not only a confirmation link:

```html
<h2>Verify your Vaishnavi Collections account</h2>
<p>Enter this 6-digit verification code in the registration screen:</p>
<p style="font-size:28px;font-weight:700;letter-spacing:6px">{{ .Token }}</p>
<p>This code expires according to your Supabase email OTP settings.</p>
```

**Reset password** — the login page calls `resetPasswordForEmail()` with redirect `/auth/reset-password`; the existing reset page calls `updateUser({ password })`. The recovery template should use the Supabase confirmation URL:

```html
<h2>Reset your password</h2>
<p>We received a request to reset your Vaishnavi Collections password.</p>
<p><a href="{{ .ConfirmationURL }}">Reset password</a></p>
<p>If you did not request this, you can ignore this email.</p>
```

Keep the default Supabase variables intact in templates. Do not paste SMTP credentials, API keys, or service-role keys into email templates or client-side code.

### Authentication flow coverage in the app

- Password login uses `signInWithPassword()`; admin/owner/staff roles are redirected to `/admin`, customers follow the safe requested redirect.
- Customer registration sends a Supabase signup OTP and verifies it with `verifyOtp({ type: "signup" })`.
- Resend registration OTP uses `resend({ type: "signup" })`.
- Forgot password uses `resetPasswordForEmail()` and a safe same-origin reset route.
- Password reset uses `updateUser({ password })` after Supabase establishes the recovery session.
- Google OAuth uses `/auth/callback` and preserves role-based redirects.

### Transactional order email environment

Set these server-only variables in local development and Vercel Preview/Production:

- `RESEND_API_KEY` — Resend API key for application order emails.
- `RESEND_FROM_EMAIL` — verified sender address.
- `RESEND_FROM_NAME` — optional sender display name.
- `ORDER_ADMIN_EMAILS` — optional comma-separated order-alert inboxes; staff profile addresses are also resolved from Supabase Auth.

The Resend API key is separate from the SMTP password even when both belong to the same Resend account. Never prefix these variables with `NEXT_PUBLIC_` and never commit their values.

### End-to-end checks before production

Test using real inboxes on a Preview deployment: signup OTP delivery, OTP verification, resend OTP, password login, Google OAuth, forgot-password email, recovery link, password update, admin/customer redirects, paid order emails to customer and staff, and order-status emails. Also inspect Resend logs and Supabase Auth logs for delivery or template errors. Code changes cannot configure the Supabase Dashboard or Vercel secrets automatically; those settings must be saved in their respective dashboards.
