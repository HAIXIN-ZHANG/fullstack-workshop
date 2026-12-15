# Migration and verification

The original teaching repositories belong to HAIXIN-ZHANG. The [source map](../README.md#source-map) links to the exact reviewed revisions. This application consolidates selected behavior in one implementation. The fictional seed and SVG illustrations were created for this workshop. No old data files, settings or compiled assets are needed.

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

## Local verification on 2026-12-15

Node 24.14.1, npm 11.11.0, local Google Chrome with Playwright. The older repositories were inspected as source only.

| Check | Observed result |
| --- | --- |
| `npm run dev` | Vite served the page on 5173 and proxied the profile and posts to Express on 3000. |
| `npm test` | Seven tests passed, covering persistence, deletion, missing IDs, validation, size limits, profile updates, explicit reset, rejected reset requests, concurrent writes, matching draft keys and malformed JSON recovery. |
| `npm run test:e2e` | All 30 tests passed, 15 independent scenarios at each of 1280 × 900 and 390 × 844. Tested sorting, cancel then create, upload, image retention and removal, profile edits, cancel then delete a different post, a blank post (400), invalid email, a two-tab missing post (404), two-tab profile edits, cancellation during a slow edit, three network interruption cases, empty feed and reset. |
| `node --test --test-name-pattern='refresh' tests/browser.test.js` | Six checks passed across both viewports. After an edit GET returned 404, a delayed list response or error could no longer overwrite a newer post. Retrying a failed list read after publishing sent only a GET to the posts endpoint. |
| `npm run reset` | Ran the CLI in an isolated copy with malformed JSON. The restored data matched the seed. The working database was unchanged. |
| `npm run build` and `npm start` | The build succeeded. Chrome loaded the bundle directly from Express, published a note to an isolated database and found it again after reload. |

Mobile coverage used an emulated touch viewport in Chromium. Physical phones, Safari and Firefox were not tested.
