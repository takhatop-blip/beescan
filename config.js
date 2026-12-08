/* API key is injected from deployment environment; browser-visible by design. */
window.BEESCAN_KEY = window.BEESCAN_KEY || (window.BEE_SCAN_ENV && window.BEE_SCAN_ENV.YT_API_KEY) || '';
