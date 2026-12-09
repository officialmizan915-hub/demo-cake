# Demo Cake — Meta Ads tracking practice website

A responsive, fictional cake-shop storefront for learning browser-based Meta Pixel tracking. It is a static website designed to be hosted free on GitHub Pages.

## What is included

- `index.html` — homepage, product collection, and demo lead form
- `product.html` — product detail page with `ViewContent` and `AddToCart`
- `cart.html` — editable shopping bag
- `checkout.html` — simulated checkout and `InitiateCheckout` flow
- `thank-you.html` — order confirmation and one-time `Purchase` event
- `styles.css` — responsive storefront design
- `config.js` — your Meta Pixel ID goes here
- `pixel.js` — loads Meta's browser Pixel and sends `PageView` on each page
- `app.js` — cart, demo checkout, and event logic
- `.nojekyll` — tells GitHub Pages not to run Jekyll processing

## Before you publish

1. Open `config.js`.
2. Replace `PASTE_YOUR_META_PIXEL_ID_HERE` with your own numeric Meta Pixel ID, keeping the quotes. Do not paste an access token here.
3. Save the file. The Pixel is intentionally disabled until a numeric ID is present.

Example format only: `window.META_PIXEL_ID = '123456789012345';` — this is an illustration, not a working Pixel ID.

You can publish before adding a Pixel ID, but events will only appear in the browser console as **not sent** until you configure your real ID.

## Free publishing with GitHub Pages

You need a GitHub account. GitHub Pages can host static HTML, CSS, and JavaScript files for free from a public repository on GitHub Free.

1. Sign in at [github.com](https://github.com/).
2. Create a new repository. Name it `demo-cake-meta-demo` and set it to **Public**.
3. Upload every file in this folder to the repository's top level (the root). Keep the filenames and folder structure unchanged. Make sure `index.html` is at the root, not inside another folder.
4. Open the repository's **Settings** → **Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch **main** and folder **/(root)**, then click **Save**.
7. Wait for the GitHub Pages deployment to finish. The published address normally looks like `https://YOUR-USERNAME.github.io/demo-cake-meta-demo/`.
8. Open the published address and test the whole journey on the live URL.

GitHub can take a short while to publish after the first save or a new commit. The repository's **Settings → Pages** area shows the published URL and deployment status.

Official GitHub guide: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Connect your Meta Pixel

1. Open [Meta Events Manager](https://business.facebook.com/events_manager2/).
2. Create or select a **Web** data source / Meta Pixel. Follow Meta's current setup flow.
3. Copy the Pixel ID (the numeric ID, not an access token).
4. In your GitHub repository, open `config.js` and choose the edit (pencil) option.
5. Replace the placeholder with your Pixel ID, for example:

   ```js
   window.META_PIXEL_ID = 'YOUR_NUMERIC_PIXEL_ID';
   ```

   Replace the example text with your actual ID. Do not include spaces. Save/commit the change.
6. Wait for the updated GitHub Pages deployment, then reload your published website.

The same `config.js` is included on all five pages. `pixel.js` loads the official Meta browser Pixel if the ID is numeric, initializes it, and sends `PageView` once per page load.

## Events implemented

| Meta standard event | When this demo fires it | Parameters included |
| --- | --- | --- |
| `PageView` | Each page load | Base Pixel event |
| `ViewContent` | A product detail page is opened | `content_ids`, `content_type`, `content_name`, `value`, `currency` |
| `AddToCart` | Add to bag is clicked | `content_ids`, `content_type`, `contents`, `value`, `currency` |
| `InitiateCheckout` | Continue to checkout is clicked in the bag | `content_ids`, `contents`, `num_items`, `value`, `currency` |
| `Purchase` | A new demo order reaches the confirmation page | `content_ids`, `content_type`, `contents`, `num_items`, `value`, `currency` |
| `Lead` | The demo newsletter form is submitted with a valid email format | `content_name` |

The currency is `BDT`, the ISO currency code for Bangladeshi taka. Prices are fictional practice values.

## Test the Pixel end to end

1. Install Meta’s **Meta Ads Data Advisor** extension (formerly Meta Pixel Helper) in desktop Chrome: https://chromewebstore.google.com/detail/meta-ads-data-advisor/fdgfkebogiimcoedlicjlajpkdmockpc.
2. Open your **published GitHub Pages URL**, not just a local file on your computer.
3. Click the Pixel Helper extension. Confirm that it detects your Pixel and a `PageView` event.
4. In Events Manager, open your Pixel's **Test events** area. Follow the instructions shown there to test website activity. Keep Events Manager open while you browse the site.
5. In another tab, use this test journey:
   - Homepage → expect `PageView`.
   - Submit the demo email form → expect `Lead`.
   - Open a cake product → expect `PageView` and `ViewContent`.
   - Click **Add to bag** → expect `AddToCart`.
   - Open the bag and click **Continue to checkout** → expect `PageView` and `InitiateCheckout`.
   - Complete the fictional details, tick the practice-order checkbox, and place the demo order → confirmation page should send `PageView` and `Purchase`.
6. Check the event names and parameters in Meta Ads Data Advisor / Events Manager. Browser extensions, tracking protection, ad blockers, consent controls, or network settings can prevent events from loading.

Meta's Pixel Helper guide: https://www.facebook.com/business/help/198406697184603

## Important demo limitations and privacy notes

- This is a **practice storefront**, not a real business.
- No card details are requested. No payment gateway is connected.
- There is no server, database, email service, or real order fulfilment.
- Cart items are saved in this browser's `localStorage`; the temporary fake order is saved in `sessionStorage` so the confirmation page can display it.
- Checkout form values (name, email, address, and postcode) are not saved and are not passed to Meta. Use fictional information only.
- The newsletter form does not store or send the typed email. It only fires a `Lead` event after the form passes browser validation.
- The browser Pixel may still receive standard browser/device signals as part of Meta's Pixel operation. Use this demo only with appropriate notice/consent for your location and test audience.
- A browser Pixel is not the same as the Conversions API. Server-side events require a server-side implementation; do not place Meta access tokens in frontend JavaScript.
- This website does not include a cookie-consent manager, domain verification, a product catalog, or real Ads Manager campaigns.
- GitHub Pages sites are publicly accessible. Do not upload credentials, access tokens, customer information, or private files to the repository.

## Reset the demo

Use **Reset demo bag** on the confirmation page, or clear this site's local storage and session storage in your browser's developer tools. The Pixel event history in Events Manager is separate and is not cleared by resetting the storefront.


## Optional: Conversions API (server-side tracking)

The base GitHub Pages version supports browser Pixel tracking. To add a server-side Conversions API endpoint, follow [CAPI-SETUP.md](CAPI-SETUP.md). This uses a Cloudflare Worker and requires a Meta access token stored as a Cloudflare Secret; never put that token in GitHub or browser code.


## Second practice site: Demo Cake

This is a separate copy of the Crumb & Co. practice storefront, rebranded as **Demo Cake**.
Its `config.js` intentionally contains a blank Pixel ID placeholder. Configure the Pixel ID
you want to use before testing. You may use the same Pixel as another demo site, but events
from both sites will then appear in the same Events Manager data source. For cleaner practice,
create a separate test Pixel if your Meta account allows it.

The optional Cloudflare Worker files are included under `cloudflare-worker/`.
Deploy the Worker separately; do not upload Meta access tokens to this GitHub repository.
