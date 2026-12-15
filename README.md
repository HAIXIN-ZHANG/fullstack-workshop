# Fullstack Workshop

Follow a post from a browser form through a REST API and back to a small personal feed. Create, edit and delete posts, try a photo, edit the author's profile and reset the fictional data.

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

The first launch copies [the seed](data/seed.json) into Git-ignored `data/db.json`. Use **Reset demo data** and confirm to discard the current profile, posts and images. On a phone, use the circular arrow in the header. Reload any other open tabs after a reset.

If the server reports invalid JSON on startup, stop it and inspect `data/db.json`. Copy any work you want to keep before running `npm run reset`. The reset command reads only the seed and replaces even a malformed local file. Normal startup leaves an existing broken file untouched.

One fictional user owns the feed. Use sample details and pictures. Each selected image is saved as a data URL in the JSON file. This teaching store rewrites the file on every change and serializes writes within one server process. Run one backend per file. There are no accounts or access controls. Keep the workshop local.

See the [API reference](docs/api.md) and [migration notes and verification results](docs/migration.md).

## Source map

Each link opens a file at the revision selected for review. Private repositories require access.

| Area | Source | What to review |
| --- | --- | --- |
| Baseline | [web-20](https://github.com/HAIXIN-ZHANG/web-20/blob/09361d057883c1dbf28a4ae63287735824ee587d/frontend/index.js) | Use the split frontend and backend as the starting point. Trace post and profile editing. |
| Later variant | [web-21](https://github.com/HAIXIN-ZHANG/web-21/blob/e65a553f9a725dae2dbc5b26720c16881d9ccb9f/frontend/src/js/database/database.js) | Compare API helpers and profile updates with the baseline. |
| Post editing | [TopSocialProject-Instagramly](https://github.com/HAIXIN-ZHANG/TopSocialProject-Instagramly/blob/a52b41f6689f98dcb20c51a792f76333a5ff706a/src/js/page-content/update-post.js) | Compare create and update flows. |
| Earlier social app | [TopSocialProject](https://github.com/HAIXIN-ZHANG/TopSocialProject/blob/1cf7005466bb7a3578d43bc53439919fde1d01aa/frontend_example/index.js) | Record any distinct behaviour in messaging and requests before deciding what to keep. |
| Alternate implementation | [webProject](https://github.com/HAIXIN-ZHANG/webProject/blob/3644d2c144fdf186c6fafad0965144ce93743448/src/js/page-content/update-post.js) | Check for differences in post editing. |
| Minimal example | [web-test](https://github.com/HAIXIN-ZHANG/web-test/blob/a63a8b059a7452db64ea43eb8a58a4a84c4dd9f4/src/js/page-content/post-content.js) | Compare the earlier rendering exercise. |
| REST exercise | [express-restful-review](https://github.com/HAIXIN-ZHANG/express-restful-review/blob/887e3d7102a43eba5421c7adcd6f255857990d50/src/controllers/post.js) | Review the request parameters and confirm that updates and deletions actually change the data. |
