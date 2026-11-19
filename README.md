# Northern Flights Disc Golf

Static website published from main by GitHub Pages at https://www.northernflightsdiscgolf.ca.

## Updating the website

Run with Node.js (no dependencies):

```sh
node scripts/build-site.mjs
node scripts/check-site.mjs
```

Commit source edits and generated root HTML files. GitHub Pages serves committed files directly.

- Shared header, navigation, and footer: `partials/`.
- Homepage, current event notice, and historical events: `content/home.html`, `content/events.html`, and `content/past-events.html`.
- Seven original announcements and their dates: `content/news/posts.json`. The homepage shows the first three; all have full article pages.
- Shared layout styles: `static/site-refresh.css`; accessible navigation: `script.js`.
- Other content pages: edit root HTML, then rebuild to synchronize layout and metadata.
- Original media remains in place. Smaller homepage/news images are in `static/optimized/`.
- `content/unavailable-media.json` records missing original media. Restore an image/video only when its actual source file is available.

Confirm upcoming dates before updating event notices. Past-season schedules are labelled as historical.

The build leaves standalone games and game privacy policies unchanged. Keep existing game paths for browser saves. The gaming catalogue links to https://gaming.nfdg.ca; DiscMon's public game and Ubuntu score service remain on their existing origin. Keep DNS, CNAME, forwarding, authentication scripts, and backend settings separate from routine content updates.

## Validation

The checker validates shared navigation, one H1 per content page, metadata, local link targets, news routes, and sitemap routes. Also review desktop and mobile layouts and keyboard navigation when changing shared components. It does not submit contact forms or perform store transactions.
