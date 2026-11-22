# Khan & Co. — E-Commerce Storefront

A browser-only storefront demo for exploring a catalog, building a shopping bag, and reviewing delivery estimates without a framework or real payments.

## Product tour

![Khan & Co. product tour showing the storefront, checkout, sample orders, and delivery tracking](docs/media/storefront-overview.gif)

[Browse the full-page screenshots](docs/media/screenshots), including all 42 catalog items, the empty bag, and the Jasmine test runner.

## Key features

- Find products by name or keyword and narrow the catalog with category filters.
- Add products and quantities to a shopping bag that persists in the current browser.
- Adjust quantities and delivery options and see shipping, estimated tax, and the order total update.
- Re-add products from sample orders and open the sample delivery-tracking screen.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript, browser ES modules |
| Data | Local catalog and sample orders, browser local storage for cart state |
| Runtime assets | Local product images, Day.js for delivery dates, Google Fonts |
| Quality checks | Jasmine in headless Chromium through Playwright |

## Architecture

Each HTML page is a separate entry point. The storefront reads the catalog from [`data/products.js`](data/products.js). Storefront, checkout, and order scripts share [`data/cart.js`](data/cart.js) for bag mutations and persistence. Checkout splits item and delivery rendering from the payment summary. Orders and tracking use static sample data. [`backend/products.json`](backend/products.json) is reference data, separate from the live demo catalog.

## Engineering decisions

- **Keep the app build-free.** Browser modules separate catalog, cart, and checkout logic while the pages remain directly servable over HTTP.
- **Share bag state across pages.** The cart uses a same-origin `cart` local-storage entry. A missing entry loads sample items, while an explicitly saved empty bag stays empty.
- **Store catalog prices in cents.** The payment summary calculates line totals and shipping from numeric values and formats the result for display. The estimated tax is a fixed demo calculation.

## Getting started

Serve the repository root over HTTP. Viewing the demo requires no npm installation or build.

```powershell
py -m http.server 8000
```

Use `python -m http.server 8000` if the Python launcher is unavailable. Open [the storefront](http://localhost:8000/amazon.html). With VS Code Live Server, use the port that the extension displays. No environment variables are needed.

## Guided walkthrough

1. Open `/amazon.html`, search or filter the catalog, and add an item.
2. Open `/checkout.html`, change a quantity or delivery option, and compare the totals. Remove every item to see the empty bag.
3. Open `/orders.html` and choose **Buy it again** to re-add a sample item. Choose **Track package** to see the shared sample tracking screen at `/tracking.html`.

To restore the sample bag, clear the `cart` entry in local storage and reload. To change the catalog, edit the `products` array in `data/products.js`.

## Quality baseline

Open `/tests/tests.html` while serving the repository to view the Jasmine runner. It covers cart updates, checkout rendering, and currency formatting. To run the same suite headlessly, use Node.js 22 and npm:

```bash
npm ci
npm run test:install-browser
npm test
```

The headless run passed all 12 Jasmine specs locally. The [Quality checks workflow](.github/workflows/quality.yml) runs the suite on pushes and pull requests.

### Pre-push hook

After installing the test dependencies and Chromium, enable the repository hook once per clone:

```bash
git config --local core.hooksPath .githooks
```

The hook blocks a push if the browser suite fails. The suite needs access to the checkout’s Day.js module on unpkg.

## Known limitations

- **Place your order** is a demo control. It does not submit a payment or create an order. Order history is preloaded, and each tracking link leads to the same fixed sample.
- Checkout and the order-summary tests import Day.js from unpkg. If that module is unavailable, checkout can fail to render. Google Fonts are optional at runtime because the stylesheet supplies fallback fonts.
- Cart data stays in the current browser and origin. The app has no account, inventory, or order-processing backend.

## License

[MIT License](LICENSE).

## Author

**Jahid Khan Tuhin** · Full-stack JavaScript engineer

[LinkedIn](https://www.linkedin.com/in/jahidkhantuhin/)
