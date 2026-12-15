# Examples

- `examples/` must be served over http: run `python -m http.server 8080` from the repo root and open `/examples/`.
- Most examples load `dist/gridviz.js`, so the site shows whatever was last built there (see [releases.md](releases.md)).
- `examples/view.html` keeps the code panel's on/off state in `localStorage`, so a script reusing a browser context and clicking `#toggle` once per page gets the opposite state on every other page.
- `ships.html` views are entries in its `viewSections` table (styles, detail, key, tooltip). Its data lives elsewhere: see [datasets.md](datasets.md).
- The Christmas legend's original Imgur light sprite requires `referrerPolicy="no-referrer"`: Imgur rejects the localhost referrer.
- The Christmas background layer's filter covers the whole canvas, including the sea; its tint affects the map background colour.
- The integrated browser screenshot does not capture Chrome's native select popup; temporarily setting the font select's `size` allows visual inspection of its option fonts.
