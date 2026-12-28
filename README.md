# Brown Cherry · Manipal

Responsive restaurant and bakery website with animated cherry illustrations, a searchable menu, a personal order list, and directions. The site uses plain HTML, CSS and JavaScript. All fonts and images are local.

## Run locally

From the repository root, run

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). Use an HTTP server so the browser can load `menu.json`.

## Menu and ordering

- **Live menu** opens Petpooja in a new tab. The link is assigned to **Table 13**. Only guests at that table should submit dine-in orders there.
- **Browse dishes** uses a dated snapshot of 271 menu items checked on 28 December 2026. To refresh the local catalogue, update `checked` and `items` in `menu.json`. The site does not automatically sync stock from Petpooja.
- **My list** keeps quantities in the current browser session and calculates a dine-in subtotal. Customers confirm direct delivery within 5 km by phone or place an order separately on Swiggy or Zomato. The list does not submit orders or collect payment.

## Files and hosting

Serve the repository root as a static website. No build step or environment variables are required. Publishing changes on a different host requires a separate deployment.

- `index.html` contains the page, dialogs and hand-drawn SVG artwork.
- `style.css` controls layouts, typography, animation and reduced motion.
- `script.js` handles menu search, filters, the order list and external links.
- `table.webp` and `selections.webp` are AI-generated illustrations of the dishes. Replace them with restaurant photography as needed.
- `font-licenses.txt` contains the licenses for the bundled fonts.
