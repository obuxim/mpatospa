# mpatospa

**M**ulti **Pa**ge **to** **S**ingle **Pa**ge — a tiny, dependency-free script
that turns a static multi-page HTML/CSS template into a single-page app.

It intercepts internal links, fetches the target page with `fetch`, and swaps
the document contents in place — no full page reloads. The URL updates and the
browser back/forward buttons work.

## Usage

Include the script at the end of `<body>` on every page of your template:

```html
<script src="m2s.js"></script>
```

That's it. Internal links (relative, same-origin) are handled automatically.
External links, `mailto:`/`tel:` links, and `#` fragments are left untouched.

## Try the example

`fetch` needs pages served over HTTP (opening files via `file://` is blocked by
browsers), so serve the folder and open the example:

```sh
python3 -m http.server
# then visit http://localhost:8000/example/
```

## API

The script exposes a small helper on `window.m2s`:

- `m2s.loadPage(url)` — load a page programmatically.
- `m2s.singly()` — re-scan and bind any newly added internal links.
- `m2s.isNativeLink(href)` — test whether an href would be handled by m2s.

## License

MIT — see [LICENSE](LICENSE).
