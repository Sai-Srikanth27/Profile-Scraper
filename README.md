# Multi-Platform Profile Scraper

This project contains a Chrome Extension and a NodeJS backend to scrape LinkedIn and Instagram profiles using a "hand-off" architecture.

## Architecture

1.  **Chrome Extension**: 
    -   Detects if the user is on a valid LinkedIn or Instagram profile.
    -   Captures the fully rendered HTML DOM (`document.documentElement.outerHTML`).
    -   Sends the URL and HTML to the backend via a POST request.
    -   Displays the extracted data or status in a popup.
    -   **Strict**: Contains NO scraping logic. Only acts as a data relay.

2.  **Backend (NodeJS)**:
    -   Receives `{ url, html }`.
    -   **Router**: Determines the platform based on the URL.
    -   **Scrapers**: Dedicated modules (`scrapers/linkedin.scraper.js`, `scrapers/instagram.scraper.js`) parse the HTML using `cheerio`.
    -   Returns structured JSON data.

## Directory Structure

```
/
├── backend/
│   ├── scrapers/
│   │   ├── instagram.scraper.js
│   │   └── linkedin.scraper.js
│   ├── server.js
│   └── package.json
├── extension/
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   └── style.css
└── README.md
```

## Setup & Usage

### Backend

1.  Navigate to `backend/`.
2.  Install dependencies: `npm install`.
3.  Start server: `node server.js` (Runs on port 3000).

### Extension

1.  Open Chrome and go to `chrome://extensions/`.
2.  Enable "Developer mode".
3.  Click "Load unpacked".
4.  Select the `extension/` folder.

### Testing

1.  Open a LinkedIn or Instagram profile.
2.  Open the extension popup.
3.  Click "Send Page to Backend".
4.  View extracted data in the popup.

## Technical Decisions

-   **Manifest V3**: Compliant with latest Chrome standards.
-   **Cheerio**: Used for server-side HTML parsing as it is fast and lightweight compared to JSDOM for read-only tasks.
-   **Separation of Concerns**: The extension is "dumb", ensuring scraping logic can be updated on the server without redeploying the extension.
-   **Robustness**: Instagram scraping relies heavily on meta tags as class names are often obfuscated. LinkedIn scraping uses fallback selectors.

