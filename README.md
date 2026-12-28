# Brown Cherry · Manipal

[Visit the website](https://brown-cherry-manipal-tasting-table.fitcactus17.chatgpt.site)

A responsive restaurant and bakery site with local photography, animated SVG illustrations, dish search, category filters, a session-only list, directions and delivery options.

## Local preview

Run `python3 -m http.server 8000` at the repository root and open http://localhost:8000/. Static hosting uses the bundled menu snapshot if the same-origin menu service is unavailable.

## Production

Run `node build.mjs .` to bundle the assets and menu handler into `dist/server/index.js`. Deploy that module on a Workers-compatible host. Configure the restaurant's public Petpooja dine-in URL in the server environment as `MENU_SOURCE`. Keep that setting out of the browser bundle. Site deployment is separate from this repository.

The read-only `/api/menu` route creates a fresh anonymous session, reads the menu, excludes unavailable dishes and returns names, categories and prices. It never submits an order. Results are cached for one minute per worker instance. The browser requests updates while the page is visible. If the upstream HTML changes, check the parser in `menu-source.mjs`. Refresh the fallback `menu.json` when updating the catalogue.

Guests can call for direct delivery within 5 km or open Swiggy and Zomato. Quantities stay in the current browser session and do not transfer to a delivery app.

## Assets

WebP photos are cropped and colour-corrected originals. The font licences are in `font-licenses.txt`. Motion honours the device’s reduced-motion setting.
