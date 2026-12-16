# Fullstack Workshop

Build a personal feed with vanilla JavaScript and Express. [Follow one post through the code](docs/walkthrough.md).

**Run locally only.** The write API has no authentication.

![Fullstack Workshop showing Maya’s demo profile, a lake photo and two text posts](docs/feed.png)

Practise following a post from a browser form through Fetch and Express to a JSON file, then re-render the feed. Try a blank post or edit a deleted one to see how the UI handles errors.

## Run locally

Use Node.js 22.13+ and npm. Run everything from the repository root.

```sh
npm ci
npm run dev
```

Open [the feed](http://127.0.0.1:5173). Try **New post** or follow [one post through the code](docs/walkthrough.md). Stop the servers with Ctrl+C.

The browser loads HTML, CSS and vanilla JavaScript from Vite on port 5173. Vite proxies relative `/api` requests to Express on port 3000. Express owns validation and file access. For a two-terminal demonstration, run `npm run dev:backend` and `npm run dev:frontend` separately. Set the same `PORT` in both terminals to change the API port.

| Command | Purpose |
| --- | --- |
| `npm run build` | Bundle the frontend into `frontend/dist/`. |
| `npm start` | After building, serve the bundle and API at [127.0.0.1:3000](http://127.0.0.1:3000) with Vite stopped. |
| `npm test` | Exercise Express over HTTP with isolated temporary data. |
| `npm run test:e2e` | Drive the Vite frontend and real Express API with Playwright and temporary data. |
| `npm run reset` | With the server stopped, discard local changes and restore the demo. |

Browser tests use Playwright Chromium if installed, otherwise local Google Chrome. On a machine without either, `npx playwright install chromium` downloads the matching browser. The app itself needs no browser automation.

## Reading the code

Start with the [guided exercise](docs/walkthrough.md). For the shortest path through a text post, follow [the form](frontend/src/post-form.js) → [Fetch](frontend/src/api.js) → [Express](backend/routes/posts.js) → [the database](backend/database.js) → [the feed](frontend/src/feed.js).

- [main.js](frontend/src/main.js) connects the buttons to the post, [profile](frontend/src/profile-form.js) and [confirmation](frontend/src/confirm-dialog.js) dialogs.
- [server.js](backend/server.js) starts the process. [app.js](backend/app.js) connects the routes, JSON middleware and static files.
- Save [images](frontend/src/image.js), [serialized file writes](backend/store.js) and [retry handling](docs/api.md#retrying-a-post) for a second pass.

## Local data

By default, the first launch copies [the seed](data/seed.json) into Git-ignored `data/db.json`. For an isolated demo, set `DB_FILE` to a separate file in an existing directory and use the same setting for the server and `npm run reset`.

```sh
DB_FILE=/tmp/workshop-demo.json npm run dev
```

Use **Reset demo data** and confirm to discard the current profile, posts and images. On a phone, use the circular arrow in the header. Reload any other open tabs after a reset.

If the server reports invalid JSON on startup, stop it and inspect `data/db.json`. Copy any work you want to keep before running `npm run reset`. The reset command reads only the seed and replaces even a malformed local file. Normal startup leaves an existing broken file untouched.

One fictional user owns the feed. Use sample details and pictures. Each selected image is saved as a data URL in the JSON file. This teaching store rewrites the file on every change and serializes writes within one server process. Run one backend per file. There are no accounts or access controls. Keep the workshop local.

See the [API reference](docs/api.md) and [migration notes and verification results](docs/migration.md).

Consolidated from my earlier teaching exercises.
