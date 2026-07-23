/*
 * mpatospa (m2s) — Multi Page to Single Page
 *
 * Turns a static multi-page HTML/CSS template into a single-page app by
 * intercepting internal links, fetching pages with `fetch`, and swapping the
 * document contents in place. Vanilla JS, no dependencies.
 *
 * Usage: include this script at the end of <body>:
 *   <script src="m2s.js"></script>
 */
(function () {
    'use strict';

    // A link is "native" (internal) if it points to another page in this site:
    // not empty, not a pure fragment, not an absolute/external URL, and not a
    // special scheme (mailto:, tel:, javascript:, etc.).
    function isNativeLink(href) {
        if (!href) return false;
        if (href.charAt(0) === '#') return false;
        // Resolve against the current location and keep it only if same-origin.
        try {
            const url = new URL(href, window.location.href);
            if (url.origin !== window.location.origin) return false;
            if (!/^https?:$/.test(url.protocol)) return false;
            return true;
        } catch (e) {
            return false;
        }
    }

    // Rebind every internal <a> on the page to load through m2s instead of
    // triggering a full navigation. Uses a data flag so re-runs are idempotent.
    function singly() {
        const anchors = document.getElementsByTagName('a');
        for (let i = 0; i < anchors.length; i++) {
            const anchor = anchors[i];
            if (anchor.dataset.m2sBound) continue;
            if (!isNativeLink(anchor.getAttribute('href'))) continue;
            anchor.dataset.m2sBound = 'true';
            anchor.addEventListener('click', onLinkClick);
        }
    }

    function onLinkClick(event) {
        event.preventDefault();
        const url = this.getAttribute('href');
        loadPage(url, true);
    }

    // Fetch `url`, swap the document's <head>/<body> for the fetched page's,
    // update the browser history, and rebind links. Set `push` to false when
    // responding to back/forward navigation so we don't stack history entries.
    function loadPage(url, push) {
        return fetch(url, { headers: { 'X-Requested-With': 'm2s' } })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('m2s: failed to load ' + url + ' (' + response.status + ')');
                }
                return response.text();
            })
            .then(function (html) {
                const doc = new DOMParser().parseFromString(html, 'text/html');
                document.documentElement.replaceChild(doc.head, document.head);
                document.documentElement.replaceChild(doc.body, document.body);
                if (doc.title) document.title = doc.title;
                if (push) {
                    window.history.pushState({ m2s: true }, '', url);
                }
                window.scrollTo(0, 0);
                singly();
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
    window.m2s = { loadPage: loadPage, singly: singly, isNativeLink: isNativeLink };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', singly);
    } else {
        singly();
    }
})();
