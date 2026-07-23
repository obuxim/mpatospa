/*
 * mpatospa (m2s) — Multi Page to Single Page
 *
 * Turns a static multi-page HTML/CSS template into a single-page app by
 * intercepting internal links, fetching pages with `fetch`, and swapping the
 * document contents in place. Vanilla JS, no dependencies, no build step.
 *
 * Usage: include this script at the end of <body>:
 *   <script src="m2s.js"></script>
 *
 * Partial swap (optional): mark the region that changes between pages and m2s
 * will swap only that element, leaving shared chrome (nav/header/footer) intact
 * and untouched — no reload, no flicker:
 *   <main data-m2s-content> ... </main>
 * Use a custom selector via the script tag:
 *   <script src="m2s.js" data-content="#main"></script>
 * With no content region defined, m2s falls back to swapping <head>/<body>.
 */
(function () {
    'use strict';

    var script = document.currentScript;
    var CONTENT_SELECTOR = (script && script.dataset.content) || '[data-m2s-content]';

    // Cache of in-flight / completed page fetches, keyed by resolved URL.
    // Stores the promise so a hover-prefetch and a subsequent click share one
    // request. Failed fetches are evicted so they can be retried.
    var cache = new Map();

    // A link is "native" (internal) if it points to another page in this site:
    // not empty, not a pure fragment, not an absolute/external URL, and not a
    // special scheme (mailto:, tel:, javascript:, etc.).
    function isNativeLink(href) {
        if (!href) return false;
        if (href.charAt(0) === '#') return false;
        try {
            var url = new URL(href, window.location.href);
            if (url.origin !== window.location.origin) return false;
            if (!/^https?:$/.test(url.protocol)) return false;
            return true;
        } catch (e) {
            return false;
        }
    }

    function fetchPage(url) {
        if (cache.has(url)) return cache.get(url);
        var promise = fetch(url, { headers: { 'X-Requested-With': 'm2s' } })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('m2s: failed to load ' + url + ' (' + response.status + ')');
                }
                return response.text();
            })
            .catch(function (error) {
                cache.delete(url);
                throw error;
            });
        cache.set(url, promise);
        return promise;
    }

    // Warm the cache for a URL without navigating (used on hover / focus).
    function prefetch(url) {
        if (!isNativeLink(url)) return;
        fetchPage(url).catch(function () { /* prefetch errors are non-fatal */ });
    }

    // Rebind every internal <a> on the page to load through m2s instead of
    // triggering a full navigation, and prefetch on hover/focus. Uses a data
    // flag so re-runs (after each swap) are idempotent.
    function singly() {
        var anchors = document.getElementsByTagName('a');
        for (var i = 0; i < anchors.length; i++) {
            var anchor = anchors[i];
            if (anchor.dataset.m2sBound) continue;
            if (!isNativeLink(anchor.getAttribute('href'))) continue;
            anchor.dataset.m2sBound = 'true';
            anchor.addEventListener('click', onLinkClick);
            anchor.addEventListener('mouseenter', onLinkHover);
            anchor.addEventListener('focus', onLinkHover);
        }
    }

    function onLinkClick(event) {
        event.preventDefault();
        loadPage(this.getAttribute('href'), true);
    }

    function onLinkHover() {
        prefetch(this.getAttribute('href'));
    }

    // Swap the current page for the fetched one. If a content region is defined
    // and present in both documents, only that element is replaced; otherwise
    // the whole <head>/<body> is swapped.
    function swap(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        if (doc.title) document.title = doc.title;

        var localContent = document.querySelector(CONTENT_SELECTOR);
        var newContent = doc.querySelector(CONTENT_SELECTOR);
        if (localContent && newContent) {
            localContent.replaceWith(newContent);
        } else {
            document.documentElement.replaceChild(doc.head, document.head);
            document.documentElement.replaceChild(doc.body, document.body);
        }
        singly();
    }

    // Fetch `url`, swap it in, and update history. Set `push` to false when
    // responding to back/forward navigation so we don't stack history entries.
    function loadPage(url, push) {
        return fetchPage(url)
            .then(function (html) {
                swap(html);
                if (push) {
                    window.history.pushState({ m2s: true }, '', url);
                }
                window.scrollTo(0, 0);
            })
            .catch(function (error) {
                console.error(error);
                // Fall back to a normal navigation so the user isn't stuck.
                window.location.href = url;
            });
    }

    // Support the browser back/forward buttons.
    window.addEventListener('popstate', function () {
        loadPage(window.location.href, false);
    });

    // Expose for manual use / debugging.
    window.m2s = {
        loadPage: loadPage,
        prefetch: prefetch,
        singly: singly,
        isNativeLink: isNativeLink
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', singly);
    } else {
        singly();
    }
})();
