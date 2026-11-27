# INFOGRA Mobile App (Internal Build)

React Native (Expo) app sharing the production backend at https://www.infogra.tech.

## Status
Internal development only. NOT released. No public builds, no store listings.

## Run
```bash
cd mobile
npm install
npx expo start
```

## Notes
- API base: `src/api.ts` — uses `__DEV__` local server or production URL.
- Same product IDs, prices, availability, AI assistant, PC Builder APIs as the website.
- Arabic default RTL strings in `src/i18n.tsx`; English toggle in More tab.
