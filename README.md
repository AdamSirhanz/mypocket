# MyPocket PWA

A responsive React personal-finance tracker for weekly allowances, daily expenses, savings and analytics.

## Run locally
1. Install Node.js (LTS).
2. Extract this folder.
3. Open a terminal in this folder and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite (usually http://localhost:5173).

## Build for hosting
```bash
npm run build
npm run preview
```
Deploy the generated `dist/` folder to a static host such as Netlify or Vercel. PWA installation requires HTTPS (localhost is also accepted for development).

## Install on iPhone
1. Deploy the app to an HTTPS address.
2. Open that address in Safari on your iPhone.
3. Tap Share, then **Add to Home Screen**.
4. Confirm **Add**. Launch MyPocket from the new Home Screen icon.

## Data and calculations
- All records are saved in this browser's localStorage.
- Allowances are stored as individual records and grouped by the Monday-start week of their received date.
- Weekly balance = total allowance recorded for that week minus expenses dated in that week.
- Accumulated savings = sum of each recorded week's balance, counted once.
- Data is local to the browser/device. It does not automatically sync between devices. Export transaction history as CSV from the Transactions page.

## Notes
- The starter data is sample data and can be removed using **Clear all data** in the sidebar.
- **Restore sample data** at the bottom of a page replaces current records with fresh sample data.
- Weekly and monthly transaction filters are available in Transaction History.
