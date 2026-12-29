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
