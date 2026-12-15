# Workshop API

Send JSON with `Content-Type: application/json`. Responses contain the resource itself, a list or an error. Delete returns no body.

| Method and path | Request | Success |
| --- | --- | --- |
| GET /api/posts | — | 200, posts in insertion order, newest first |
| GET /api/posts/:id | — | 200, one post |
| POST /api/posts | Required `content`, optional `image` | 201, created post |
| PATCH /api/posts/:id | `content`, `image` or both | 200, updated post |
| DELETE /api/posts/:id | — | 204 |
| GET /api/profile | — | 200, current author |
| PATCH /api/profile | At least one of `name`, `email`, `bio`, `hobbies`, `avatar` | 200, updated profile |
| POST /api/reset | `{ "confirm": true }` | 200, restored `{ profile, posts }` |

Reset requires `Content-Type: application/json` and a single field, `confirm`, set to the boolean `true`. A missing body, an empty object, extra fields, the string `"true"` or a different content type returns 400 and leaves edits untouched.

Example post request

```json
{ "content": "Hello from my browser" }
```

The server trims text. Post text requires 1–1000 characters. A profile name requires 1–50, email up to 120, bio up to 180 and hobbies an array of up to six strings of 1–24 characters each. IDs, author and timestamps belong to the server.

Supply a PNG, JPEG or WebP data URL up to 1 MiB decoded. The server checks format prefixes and file signatures. Omit an image to keep it on edit. Send `"image": null` to remove a post image. Bundled seed pictures use local paths.

Invalid fields or JSON return 400. Missing posts or routes return 404. Oversized images or requests return 413. An unexpected server error returns 500.

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Write something before posting.", "field": "content" } }
```

## Retrying a post

The editor generates one UUID per new draft and passes it as an `Idempotency-Key` header. A key is optional for manual examples. Use 1–100 letters, digits, hyphens or underscores. Requests without a key create a new post each time.

| Situation | Workshop behavior |
| --- | --- |
| A POST never reaches Express | Retry in the same form. The first successful request creates the post. |
| Express saves the post but the response is lost | Retrying the same key and normalized content and image returns the existing post with 201. |
| The key already refers to a deleted post or the submitted values differ from the saved post | The server returns 409 (`DRAFT_CONFLICT`). Close the form and reload the feed to check the saved result. |
| The write succeeds but the next GET fails | **Try again** reloads the feed without resubmitting the POST. |

Keys and post IDs are stored together in `db.json` under `submissions`. The file write queue includes both the lookup and insertion. The server remembers keys across restarts and deletions until demo reset. Closing the form or reloading the page ends the browser draft. A new draft gets a distinct key even for identical text.

## Partial updates

The browser compares each edited field with its value when the form opened. Saving only a name sends `{ "name": "Robin" }`. A different tab's bio survives this change. If both tabs edit the same field, the last successful write wins.
