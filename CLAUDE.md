# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

mpatospa ("Multi Page to Single Page") is a tiny, dependency-free browser script that converts a static multi-page HTML/CSS template into a single-page app. The implementation lives entirely in `m2s.js`. There is no build system, package manager, test suite, or lint config — it is dropped into an HTML page via a `<script>` tag and runs in the browser.

## How it works

`m2s.js` is an IIFE that exposes `window.m2s = { loadPage, singly, isNativeLink }` and binds links on load:

- `isNativeLink(href)` — resolves the href against `window.location` with the `URL` constructor and treats it as internal only if it is same-origin and `http(s)`. This excludes fragments (`#...`), absolute/external URLs, and special schemes (`mailto:`, `tel:`, `javascript:`).
- `singly()` — scans all `<a>` tags and attaches a `click` listener to each native link. It marks bound anchors with `data-m2s-bound` so repeated calls are idempotent (important because it re-runs after every page swap).
- `loadPage(url, push)` — `fetch`es the page, parses it with `DOMParser`, and replaces the live `<head>` and `<body>` via `document.documentElement.replaceChild`. It updates `document.title`, pushes a history entry when `push` is true, scrolls to top, and re-runs `singly()`. On failure it logs and falls back to a normal `window.location` navigation.
- A `popstate` listener calls `loadPage(location.href, false)` so back/forward buttons work without stacking history entries.

The core idea: navigation never triggers a full page reload — links are intercepted, fetched, and swapped into the DOM in place.

## Testing / running

- `fetch` requires pages served over HTTP; opening via `file://` is blocked by browsers. Serve the repo (`python3 -m http.server`) and open `http://localhost:8000/example/`.
- `example/` contains three linked pages (`index`, `about`, `contact`) that exercise in-place navigation and history.

## Conventions

- Keep it vanilla JS with **no dependencies** — the project's whole purpose is to stay "very simple and tiny."
- Every example/template page must include `<script src="m2s.js"></script>` (adjust the path) for links to be rebound after a swap.
