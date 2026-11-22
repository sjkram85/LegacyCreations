# Legacy Creations — Website

A warm, botanical boutique website for **Legacy Creations** (arts, crafts, boutique apparel, and custom personalized orders), styled directly around the brand's cream (`#F9EEDC`), brushed antique gold (`#B58B50`), and terracotta (`#A85D38`) logo.

## Previewing Locally

No build tools or installation required! Simply double-click `index.html` to open it in any web browser.

## Easy Customization

All store copy, external shop/social links, catalog products, and local market dates live in one file:

- **`data/site-data.js`**:
  - `SITE_CONFIG`: Update your contact email, announcement banner, and real Etsy / Instagram / Facebook / Pinterest URLs.
  - `PRODUCTS`: Add, edit, or remove catalog pieces (title, category, price, badge, photo path, description, materials/sizing, and optional direct shop URL).
  - `MARKETS`: Update upcoming local craft fairs and pop-up market dates.

### Swapping In Real Product Photos
1. Drop your photos into `assets/images/`.
2. Update the `image` field for each item in `data/site-data.js` (e.g., `"assets/images/my-sweater.jpg"`).

## Project Structure

```
legacy-creations/
├── index.html             # Main single-page storefront & lookbook
├── styles.css             # Brand palette, editorial typography & responsive layout
├── script.js              # Category filtering, quick-view modal & inquiry form logic
├── data/
│   └── site-data.js       # Editable store links, catalog items & market schedule
└── assets/
    ├── logo.jpg           # Original uploaded logo
    ├── logo-full.png      # Transparent cropped full lockup
    ├── logo-monogram.png  # Transparent cropped LC botanical monogram (also favicon)
    └── images/            # Editorial placeholder imagery (swap with your own photos)
```

## Publishing Online

Because this site is pure HTML, CSS, and JavaScript, you can publish it for free in under a minute on **Netlify**, **Cloudflare Pages**, **Vercel**, or **GitHub Pages** — and easily connect a custom domain like `legacycreations.com` or wire the inquiry form to Formspree/Web3Forms when ready.
