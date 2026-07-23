# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

mpatospa ("Multi Page to Single Page") is a tiny, dependency-free browser script that converts a static multi-page HTML/CSS template into a single-page app. The implementation lives entirely in `m2s.js`. There is no build system, package manager, test suite, or lint config — it is dropped into an HTML page via a `<script>` tag and runs in the browser.

## How it works

`m2s.js` is an IIFE that exposes `window.m2s = { loadPage, prefetch, singly, isNativeLink }` and binds links on load:

- `CONTENT_SELECTOR` — read once from the script tag's `data-content` attribute (via `document.currentScript`), defaulting to `[data-m2s-content]`. Determines the partial-swap region.
- `isNativeLink(href)` — resolves the href against `window.location` with the `URL` constructor and treats it as internal only if it is same-origin and `http(s)`. Excludes fragments (`#...`), absolute/external URLs, and special schemes (`mailto:`, `tel:`, `javascript:`).
- `fetchPage(url)` — fetches and caches page text in a module-level `Map` keyed by URL. It stores the **promise** so a hover-prefetch and the following click share one request; failed fetches are evicted so they can retry.
- `prefetch(url)` — warms the cache without navigating; errors are swallowed.
- `singly()` — scans all `<a>` tags and, for each native link, attaches `click` (navigate) plus `mouseenter`/`focus` (prefetch) listeners. Marks bound anchors with `data-m2s-bound` so re-runs after each swap are idempotent.
- `swap(html)` — parses the fetched HTML with `DOMParser`, updates `document.title`, then does a **partial swap** (`localContent.replaceWith(newContent)`) when `CONTENT_SELECTOR` matches in both the live doc and the fetched doc; otherwise falls back to replacing the whole `<head>`/`<body>`. Re-runs `singly()` afterward.
- `loadPage(url, push)` — `fetchPage` → `swap`, pushes a history entry when `push` is true, scrolls to top. On failure it logs and falls back to a normal `window.location` navigation.
- A `popstate` listener calls `loadPage(location.href, false)` so back/forward buttons work without stacking history entries.

The core idea: navigation never triggers a full page reload — links are intercepted, fetched (often ahead of time), and swapped into the DOM in place, ideally only the content region.

Known limitation: `<script>` tags inside swapped content do not execute (DOMParser/`innerHTML` never run scripts).

## Testing / running

- `fetch` requires pages served over HTTP; opening via `file://` is blocked by browsers. Serve the repo (`python3 -m http.server`) and open `http://localhost:8000/example/`.
- `example/` contains three linked pages (`index`, `about`, `contact`). Each wraps its body content in `<main data-m2s-content>` with a shared `<nav>` outside it, exercising partial swap, prefetch-on-hover, and history.

## Conventions

- Keep it vanilla JS with **no dependencies** — the project's whole purpose is to stay "very simple and tiny."
- Every example/template page must include `<script src="m2s.js"></script>` (adjust the path) for links to be rebound after a swap.
