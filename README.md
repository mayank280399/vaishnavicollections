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
