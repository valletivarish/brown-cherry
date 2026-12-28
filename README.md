# Brown Cherry · Manipal

[Visit Brown Cherry](https://brown-cherry-manipal-tasting-table.fitcactus17.chatgpt.site)

A restaurant and bakery website with a searchable chalkboard menu, an illustrated daily menu guide, photography, reviews, directions and delivery links. The restaurant offers phone delivery within 5 km. Swiggy and Zomato open separately.

## Build and deployment

Run `node build.mjs .` at the repository root to bundle static assets and the handler into `dist/server/index.js`. Deploy the generated module to a Workers-compatible host. Set `MENU_SOURCE` in the server environment to the restaurant's Petpooja dine-in URL. Keep the URL and session cookies out of the repository. A static file server alone cannot supply the menu. The production site is deployed separately from GitHub.

## Menu

The read-only `/api/menu` route reads public Petpooja menu HTML through an anonymous session. This is a web scraper. It never submits an order. Confirm permission for automated access with Petpooja and use an approved feed when available. If the upstream layout changes, check `menu-source.mjs`.

Each page load or refresh requests the menu once. Browsing, searching, changing tabs and leaving the page open make no extra menu requests. The worker shares simultaneous requests and stores no completed menu. The board uses available dishes and their prices. The meal guide, food photos and dish-specific reviews use the entire catalogue, including temporarily unavailable dishes. The guide links to a populated category or the menu overview. A failed load shows Refresh page and Call us. There is no bundled menu snapshot.

## Event themes

Leave the server variable `SITE_EVENT` unset or set it to `off` for the original cream and cherry theme. Set it to one of the values below to enable an event across the site on the next page load. No calendar schedule or visitor override is active.

| Event | SITE_EVENT |
| --- | --- |
| New Year | `new-year` |
| Sankranti | `sankranti` |
| Valentine's Day | `valentines-day` |
| Holi | `holi` |
| Independence Day | `independence-day` |
| Diwali | `diwali` |
| Christmas | `christmas` |

Palettes and illustration choices are in `events.js`. Only an enabled theme loads `events.css`. Automatic animation respects reduced motion. Selecting a new meal or review restarts its timer. Repeated taps on the current selection do nothing. Rotation pauses when its section is out of view, the page is hidden, or the controls have keyboard focus. The meal action also stays stable while a pointer is over it.

## Assets

WebP photos are cropped and colour-corrected originals. Font licences are in `font-licenses.txt`.
