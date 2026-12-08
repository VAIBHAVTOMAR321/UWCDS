# Ekal Mahila — React JSX project

This is a React + Vite conversion of the supplied UWCDS Ekal Mahila website.
All 13 website pages are rendered by `.jsx` components. There are no HTML page-content files; `index.html` is only the Vite application mount shell.

## Run locally

1. Extract this folder.
2. Open the folder in VS Code.
3. Run:

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Structure

- `src/pages/` — 13 page-specific JSX components.
- `src/components/SiteHeader.jsx` — reusable React navigation/header.
- `src/utils/pageInteractions.js` — compatibility adapter for the original form validation, conditional fields, carousel and demo interactions.
- `src/styles/index.css` — original stylesheet, retained.
- `src/styles/react-overrides.css` — React integration overrides.
- `public/assets/images/` — original supplied images.

## Notes

- Original page text, visual markup, CSS and local images are retained as closely as possible.
- The original form and login flows are frontend demonstrations; they are not connected to a production API, SMS OTP provider or government submission backend.
- Internal page links use clean, extensionless routes such as `/about-uwcds` and `/registration`. Legacy `.html` URLs are normalized to their clean routes, and `App.jsx` selects the matching JSX page.
