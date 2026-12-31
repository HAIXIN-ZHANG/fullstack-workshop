# Fullstack Workshop

A small social feed for learning how a web application fits together. Follow one post from a browser form, through Fetch and Express, to a JSON file and back to the page. It is written in plain JavaScript, for people who know the basics and want to see the whole path.

![Fullstack Workshop showing Maya’s demo profile, a lake photo and two text posts](docs/feed.png)

**Run it locally only.** The API has no authentication, so do not put it on a public server.

## Run it

You need Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5173> and choose **New post**. Stop the servers with Ctrl+C.

## Follow the code

The [walkthrough](docs/walkthrough.md) is a guided exercise. The shortest path through a text post is:

[the form](frontend/src/post-form.js) → [Fetch](frontend/src/api.js) → [Express](backend/routes/posts.js) → [the data file](backend/database.js) → [the feed](frontend/src/feed.js)

Vite serves the page on port 5173 and passes `/api` requests to Express on port 3000. Express validates each request and is the only part that touches the file. Once the main path is clear, look at [image uploads](frontend/src/image.js), [file writes](backend/store.js) and [retries](docs/api.md#retrying-a-post).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the page and the API |
| `npm run build` | Bundle the frontend into `frontend/dist/` |
| `npm start` | Serve the built page and the API at <http://127.0.0.1:3000> |
| `npm test` | Test the API with temporary data |
| `npm run test:e2e` | Test the page and the API in a browser with temporary data |
| `npm run reset` | Restore the demo data, with the server stopped |

The browser tests use Playwright's Chromium or an installed Google Chrome. If you have neither, run `npx playwright install chromium`.

## Data

The first start copies [the sample data](data/seed.json) to `data/db.json`, which Git ignores. Use sample details and pictures only. **Reset demo data** in the page, or `npm run reset`, discards your changes.

To keep a separate copy, set `DB_FILE` to a file in an existing folder, and use the same value for every command:

```sh
DB_FILE=/tmp/workshop-demo.json npm run dev
```

If the server reports invalid JSON, copy anything you want to keep from the file, then run `npm run reset`. The whole file is rewritten on every change, so run one server for each file.

[API reference](docs/api.md) · [Sources and test results](docs/migration.md)
