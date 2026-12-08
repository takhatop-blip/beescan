# BeeScan

A bilingual YouTube readiness-check tool. The static front end calls YouTube Data API v3 from the visitor's browser.

## Configure the API key

The browser needs a Google API key, which is visible to visitors by design. Do not commit the value. Configure `YT_API_KEY` in the deployment environment and inject it as `window.BEE_SCAN_ENV.YT_API_KEY` before `config.js` runs. Restrict the key in Google Cloud Console to the required web referrers and YouTube Data API v3.

GitHub Pages does not substitute environment variables into static files. If GitHub Pages is used, an authorized build/deployment step must provide this browser-visible configuration; without it, analysis is intentionally unavailable.
