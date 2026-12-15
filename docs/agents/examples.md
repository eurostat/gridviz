# Examples

- `examples/` must be served over http: run `python -m http.server 8080` from the repo root and open `/examples/`.
- Most examples load `dist/gridviz.js`, so the site shows whatever was last built there (see [releases.md](releases.md)).
- `examples/view.html` keeps the code panel's on/off state in `localStorage`, so a script reusing a browser context and clicking `#toggle` once per page gets the opposite state on every other page.
- `ships.html` views are entries in its `viewSections` table (styles, detail, key, tooltip). Its data lives elsewhere: see [datasets.md](datasets.md).
- The Christmas legend's original Imgur light sprite requires `referrerPolicy="no-referrer"`: Imgur rejects the localhost referrer.
- The Christmas demo uses the atlas's GISCO elevation tiles and EPSG:3035 resolutions; the server's z13+ tiles return 404, so it caps at z12.
- The Christmas legend reuses unchanged rows and preserves scroll and keyboard focus when categories change, because map redraws also update the legend.
- The Christmas demo scales Mountains of Christmas separately in CSS and the canvas label layer's `exSize`; keep both in sync when changing its size.
- The Christmas population slider follows the 50,000-cell safety cap and viewport: a fixed range can otherwise select the same capped dataset at every value.
- The integrated browser screenshot does not capture Chrome's native select popup; temporarily setting the font select's `size` allows visual inspection of its option fonts.
