# Add Meta Conversions API to Demo Cake (free demo setup)

This adds a Cloudflare Worker endpoint while keeping the storefront hosted on GitHub Pages. It sends the same `event_id` through Meta Pixel and Conversions API so Meta can deduplicate matching browser/server events.

## Important safety notes

- This is a learning/demo integration, not a production checkout system.
- The demo Purchase event is simulated; no payment is taken and no order is verified by a server.
- Never put `META_ACCESS_TOKEN` in GitHub, `config.js`, `pixel.js`, HTML, or browser JavaScript. Store it only as a Cloudflare Worker secret.
- The Worker deliberately does not send form names, email addresses, phone numbers, or postal addresses. It sends the browser user-agent plus event metadata. Match quality may therefore be limited.
- CORS/origin checks reduce casual cross-site calls but are not authentication. A public demo endpoint can still be called by a determined third party. Do not use this implementation for a real store without server-verified orders, abuse protection, consent/privacy review, and production monitoring.

## 1. Deploy the Worker

1. Create a free Cloudflare account at https://dash.cloudflare.com/.
2. Open **Workers & Pages** → **Create** → **Create Worker**.
3. Give it the name `crumb-co-meta-capi` and deploy the starter Worker.
4. Open the Worker → **Edit code**.
5. Replace the starter code with the complete contents of `cloudflare-worker/index.js` from this package, then **Save and Deploy**.
6. Your Worker URL will look like `https://crumb-co-meta-capi.YOUR-SUBDOMAIN.workers.dev`.

The API endpoint is that URL plus `/api/meta-event`.

## 2. Add Worker variables and secret

In the Worker dashboard, open **Settings** → **Variables and Secrets**. Add:

| Name | Type | Value |
|---|---|---|
| `META_PIXEL_ID` | Text variable | Your Pixel ID: `1379610120916515` |
| `ALLOWED_ORIGIN` | Text variable | Your GitHub Pages origin only, e.g. `https://YOUR-USERNAME.github.io` |
| `META_API_VERSION` | Text variable | `v25.0` |
| `META_TEST_EVENT_CODE` | Text variable | `TEST89191` while testing only |
| `META_ACCESS_TOKEN` | Secret | Generate in Events Manager; paste directly into Cloudflare secret field |

For `ALLOWED_ORIGIN`, use only the scheme and host. Do not include the repository path or trailing slash. Example: if the site is `https://alice.github.io/demo-cake-meta-demo/`, set `https://alice.github.io`.

Save and deploy the updated Worker settings.

## 3. Generate a CAPI access token

1. Open Meta Events Manager and select the same Pixel/dataset.
2. Open **Settings**.
3. Find the **Conversions API** section and the manual/direct integration setup.
4. Generate an access token.
5. Copy it directly into Cloudflare as the `META_ACCESS_TOKEN` secret.

Do not send the token in chat or commit it to GitHub. If it is ever exposed publicly, revoke/rotate it in Meta.

## 4. Point the website at the Worker

Edit `config.js` in the GitHub repository. Keep the Pixel ID and fill in the Worker endpoint:

```js
window.META_PIXEL_ID = '1379610120916515';
window.META_CAPI_ENDPOINT = 'https://crumb-co-meta-capi.YOUR-SUBDOMAIN.workers.dev/api/meta-event';
```

Use your actual Worker URL. Commit the change and wait for GitHub Pages to redeploy. Hard-refresh the website.

## 5. Test events

1. Keep `META_TEST_EVENT_CODE=TEST89191` configured on the Worker while testing (assuming this is the current code shown in your Pixel's Test Events tab).
2. Open Events Manager → your Pixel → **Test Events**.
3. Open the live site and perform each action: homepage, product view, add to cart, checkout, fake purchase, newsletter lead.
4. You should see browser and server activity. Matching events should be deduplicated because the same event name and event ID are sent on both channels.
5. In Test Events, inspect the server event details and any diagnostics. The Worker returns Meta's response to the browser console/network request.
6. After testing, remove `META_TEST_EVENT_CODE` from Cloudflare and deploy the change. Otherwise subsequent events remain test events.

## 6. Troubleshooting

- **CAPI request fails / CORS:** Check that `ALLOWED_ORIGIN` exactly matches the live site's origin, e.g. `https://alice.github.io`, not the full repository URL.
- **Worker says missing token:** Add `META_ACCESS_TOKEN` as a Cloudflare Secret, not a text variable.
- **Meta says invalid token:** Generate a fresh token in Events Manager and replace the Cloudflare secret.
- **Pixel works but server event does not:** Confirm `META_CAPI_ENDPOINT` has the full `/api/meta-event` path and the Worker is deployed.
- **Events appear twice:** Confirm the browser and server event names match and the same `event_id` is sent to both. This package generates one ID per action and reuses it.
- **No Purchase:** Complete the fake checkout from the beginning. The demo only triggers Purchase after a valid demo order is created in that browser session.

## What this demo sends

Allowed events: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`, `Lead`.

CAPI event fields include `event_name`, `event_time`, `event_id`, `action_source=website`, `event_source_url`, `client_user_agent`, and a restricted set of ecommerce `custom_data`. No raw form fields are forwarded. The Worker does not store event payloads.
