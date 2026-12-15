# Fullstack Workshop

Teach how a post travels from a form through Fetch and Express to a JSON file and back to the feed.

Use Node.js 22.13+ and npm with Express 5, Vite 8 and Playwright 1.x.
Keep it vanilla JS + Express + JSON file.
Keep the workshop local because the write API has no authentication.

Run these commands in order.
- `npm test`
- `npm run build`
- `npm run test:e2e`

Never touch data/db.json in tests. Use temporary files for every test.
