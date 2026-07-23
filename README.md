# mpatospa

**M**ulti **Pa**ge **to** **S**ingle **Pa**ge — a tiny, dependency-free script
that turns a static multi-page HTML/CSS template into a single-page app.

It intercepts internal links, fetches the target page with `fetch`, and swaps
the document contents in place — no full page reloads. The URL updates and the
browser back/forward buttons work. Links are prefetched on hover/focus, so a
click usually resolves instantly.

## Usage

Include the script at the end of `<body>` on every page of your template:

```html
<script src="m2s.js"></script>
```

That's it. Internal links (relative, same-origin) are handled automatically.
External links, `mailto:`/`tel:` links, and `#` fragments are left untouched.

### Partial swap (recommended)

Mark the one region that changes between pages and m2s swaps only that element,
leaving shared chrome (nav/header/footer) untouched — no reload, no flicker:

```html
<nav>...</nav>              <!-- shared, never reloads -->
<main data-m2s-content>
  ...page content...
</main>
```

Prefer a different selector? Set it on the script tag:

```html
<script src="m2s.js" data-content="#main"></script>
```

If no content region is present, m2s falls back to swapping the whole
`<head>`/`<body>`.

### Prefetch on hover

When the pointer enters an internal link (or it receives keyboard focus), m2s
fetches that page in the background and caches it. The click then reuses the
cached response, so navigation feels instant. Prefetch failures are silent and
never block a real click.

> Note: fetched pages are cached for the life of the page view, and injected
> `<script>` tags in swapped content do not execute (a standard limitation of
> DOM-based swapping).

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
- `m2s.prefetch(url)` — warm the cache for a URL without navigating.
- `m2s.singly()` — re-scan and bind any newly added internal links.
- `m2s.isNativeLink(href)` — test whether an href would be handled by m2s.

## License

MIT — see [LICENSE](LICENSE).
