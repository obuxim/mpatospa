# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

mpatospa ("Multi Page to Single Page") is a tiny, dependency-free browser script that converts a static multi-page HTML/CSS template into a single-page app. The entire implementation lives in `m2s.js` (~35 lines). There is no build system, package manager, test suite, or lint config — it is meant to be dropped into an HTML page via a `<script>` tag and run in the browser.

## How it works

The script has two functions and runs `singly()` immediately on load:

- `singly()` — scans all `<a>` tags on the page. It rewrites only *native* (internal) links: anything that is not empty, not a fragment (`#...`), and not an absolute URL (`http...`). For each such link it removes the `href` and replaces it with an `onclick="loadPage(<href>)"` handler.
- `loadPage(url)` — issues an `XMLHttpRequest` GET for the target page and, on success, replaces `document.documentElement.innerHTML` with the response, then re-runs `singly()` to rebind links in the newly injected markup.

The key architectural idea: navigation never triggers a full page reload. Links are intercepted, fetched via XHR, and swapped into the DOM in place, so the site behaves as a single page.

## Working notes

- Because `loadPage` fetches via `XMLHttpRequest`, testing requires serving files over HTTP (e.g. `python3 -m http.server`) rather than opening via `file://`, which browsers block for XHR.
- The link classifier in `singly()` uses `link.indexOf('http') >= 0` to detect external links — note this matches `http` anywhere in the string, not just at the start.
- Keep changes vanilla JS with no dependencies; the project's purpose is to stay "very simple and tiny."
