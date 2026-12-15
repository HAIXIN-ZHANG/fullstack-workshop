# Migration and verification

The original teaching repositories belong to HAIXIN-ZHANG. The [source map](#source-map) links to the exact reviewed revisions. This application consolidates selected behavior in one implementation. The fictional seed and SVG illustrations were created for this workshop. No old data files, settings or compiled assets are needed.

| Source | Decision |
| --- | --- |
| web-20 | Keep the frontend/backend split, profile sidebar, avatar preview, list, edit-by-ID, shared post form and delete confirmation. Read the feed again after a successful write. Retry reads separately from writes. Scope the target ID to one dialog and bind the list listener once. |
| web-21 | Compare the API helpers and profile PATCH. Propagate failures to the form and return saved data. Its unfinished card handlers are redundant. |
| TopSocialProject-Instagramly | Its post form, card code and database helper match web-20 at the pinned versions. Keep one flow for choosing a photo, previewing, creating and editing. |
| webProject | Keep the same submit-time decision. Drop the unused early ID read and extra deletion argument. |
| web-test | Preserve the basic fetch-and-render exercise. Clone a template and insert user text with textContent. |
| TopSocialProject | Record the extra interactions below. They are outside this first workshop. |
| express-restful-review | Keep the route exercise and unknown-ID checks. Read req.params.id and req.body. Remove the actual array item with splice. Test later reads after every mutation. |

The earlier social app showed Primary message summaries and Requests. General cleared the list. Name filtering ignored case, and Escape cleared it. Accept removed a request and added a contact to Primary. Reject removed the request. The handlers changed browser state without durable writes. Messaging, friend requests, highlights and random image rotation are deferred.

The original Express proxy and JSON Server are replaced by a local file store. The browser uses Fetch and a single profile endpoint. Post PATCH preserves unspecified fields. The sidebar and cards render the same profile, so a name or avatar change is reflected across posts. The demo keeps name, email, bio, interests and avatar. Personality and social account fields are omitted.

No runnable automated suite was found in the reviewed revisions. The tests here cover the selected behavior and the defects found during the review.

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

## Local verification on 2026-12-15

Node 24.14.1, npm 11.11.0, local Google Chrome with Playwright. The older repositories were inspected as source only.

### Review fixes on `v1-release`

The snapshot at `ee4f500` had seven pinned source links and no feed screenshot in the README. The draft now uses a local capture of the app with fictional seed data. The seven links are preserved above.

Before the change, a temporary server accepted `{}` (200) and rejected an empty body, `{"x":1}` and `{"confirm":true}` (400). The new reset tests failed on that implementation (exit 1). With the shared JSON parser, only `{"confirm":true}` with JSON content type triggers a reset. Rejected requests left the temporary database byte-for-byte unchanged.

In a temporary project copy, the original server and CLI ignored `DB_FILE`. After the change both used the selected test file, leaving the copy's default file intact. Unsetting the variable restored the CLI's default target. The probe exited 0.

| Command at `8beea1e` | Exit code | Observed result |
| --- | --- | --- |
| `npm test` | 0 | 7 of 7 passed using temporary databases. |
| `npm run build` | 0 | Vite 8.4.3 built the frontend from 12 modules. |
| `npm run test:e2e` | 0 | 30 of 30 passed, including reset through the UI at 1280 × 900 and 390 × 844. The mobile run used touch emulation. |

### Earlier workshop checks

| Check | Observed result |
| --- | --- |
| `npm run dev` | Vite served the page on 5173 and proxied the profile and posts to Express on 3000. |
| `npm test` | Seven tests passed, covering persistence, deletion, missing IDs, validation, size limits, profile updates, explicit reset, rejected reset requests, concurrent writes, matching draft keys and malformed JSON recovery. |
| `npm run test:e2e` | All 30 tests passed, 15 independent scenarios at each of 1280 × 900 and 390 × 844. Tested sorting, cancel then create, upload, image retention and removal, profile edits, cancel then delete a different post, a blank post (400), invalid email, a two-tab missing post (404), two-tab profile edits, cancellation during a slow edit, three network interruption cases, empty feed and reset. |
| `node --test --test-name-pattern='refresh' tests/browser.test.js` | Six checks passed across both viewports. After an edit GET returned 404, a delayed list response or error could no longer overwrite a newer post. Retrying a failed list read after publishing sent only a GET to the posts endpoint. |
| `npm run reset` | Ran the CLI in an isolated copy with malformed JSON. The restored data matched the seed. The working database was unchanged. |
| `npm run build` and `npm start` | The build succeeded. Chrome loaded the bundle directly from Express, published a note to an isolated database and found it again after reload. |

Mobile coverage used an emulated touch viewport in Chromium. Physical phones, Safari and Firefox were not tested.
