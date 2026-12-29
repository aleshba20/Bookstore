# hikaya. — Bookstore concept

A responsive static demo inspired by the approved Hikaya storefront and owner dashboard designs.

## Preview
- `index.html`: public storefront, sample reader, cart, simulated checkout and demo PDF delivery.
- `admin.html`: separately opened **demo** dashboard, with local book CRUD, cover/PDF uploads, drafts, publish, order history and reset.
- Use a local server: `python -m http.server 8000`, then open http://localhost:8000.
- For GitHub Pages, choose Settings → Pages → Deploy from a branch → main → / (root).

## Important: this is a demo, not a secured or live shop
No real card information, financial transactions, or customer data are collected. All new data and files are local to the current browser (localStorage and IndexedDB). The demo entry is not authentication. A real author-only dashboard requires Supabase Auth (or equivalent), restrictive database/storage access policies, private paid-book file storage, and a server-side verified payment/fulfilment workflow. Never put secret API keys or actual paid book files in this public repository. Gumroad product setup and real merchant verification must be completed before enabling real payments.

Brand, book content, cover art and price are placeholders. The original demo PDF is not the author's actual manuscript. Inter and Playfair Display are distributed with their included OFL licenses.

## Gumroad checkout overlay
The storefront now includes Gumroad's official overlay JavaScript and custom-styled product link. It retains simulated checkout for unconfigured books. The valid canonical Gumroad product link is automatically given `?wanted=true` and `data-gumroad-single-product="true"` so the provider attempts to open the payment flow directly. If the provider script cannot load, the standard link remains usable. Gumroad may route certain purchases to hosted checkout.

When the author creates a real Gumroad product, she should upload her actual paid PDF there, set its price, complete identity and payout verification, and copy the canonical published link. In the demo admin portal, paste the link into the book editor to try it in that browser only. This is not a secure admin or shared catalog yet. For everyone to see the real checkout, update `payment-config.js` with the product mapping for the book ID (default: `things-we-never-said`), confirm storefront price matches the actual Gumroad listing, and redeploy. Gumroad handles actual orders, payments and PDF delivery. The local dashboard's order history remains simulated; real order synchronization requires a backend with verified provider webhooks or use of the Gumroad seller dashboard. Never expose real paid PDFs or secret credentials in GitHub.
