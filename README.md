# Rhino Nights — Landing Page

Static, single-product landing page (powder, capsules, oil) with cart + WhatsApp ordering and call assistant.

## Edit
- Phone / WhatsApp number, prices: top of `assets/js/main.js` (`CONFIG`, `PRODUCTS`). Also search `+919876543210` in HTML for tel links.
- Replace placeholder images in `assets/img/` (keep file names, or update paths). Hero: `hero-bg.svg`.
- Bump the `?v=1.0.0` cache tag on CSS, JS and logo links in every HTML page after each change.
- Replace sample reviews, ingredient list and policy text with real content.
- Ambient animations and hover effects live in `assets/css/fx.css` and `assets/js/fx.js` (embers, cursor light, card tilt, marquee, review auto-advance). To switch them all off, remove the `fx.css` link and `fx.js` script from `index.html`. They are disabled automatically for visitors who prefer reduced motion.

## Shopify theme
The theme lives in `assets/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/` and `templates/`. Connect this branch in Shopify admin under Online Store > Themes > Add theme > Connect from GitHub. The static site files are separate, so edits to them do not change the theme.
