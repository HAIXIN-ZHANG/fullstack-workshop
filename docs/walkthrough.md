# Follow one post

Run `npm run dev` from the repository root. Open [the feed](http://127.0.0.1:5173) and the browser's **Network → Fetch/XHR** panel. Use a fictional note. The exercise writes to your local demo.

## First pass · From text to a card

**1. Read the page.** Reload. Find `GET /api/profile` and `GET /api/posts`. Open the posts response and match a caption to a card. In [index.html](../frontend/index.html), find the empty container and the `post-card` template. [renderPosts](../frontend/src/feed.js) makes a copy for each record. Switch to **Oldest first**. Why is there no new request?

**2. Submit a note.** Choose **New post**, enter `Hello from my browser` and publish without a picture. Compare the POST request payload to its 201 response. The browser supplied `content`. The server chose the ID, author and timestamps. Find the same ID in the following GET response and in `data/db.json`.

**3. Trace the code.** Start with the first branch of `savePost`. Ignore images, retries and the write queue on your first pass.

| Stop | What to find |
| --- | --- |
| [main.js](../frontend/src/main.js) | The button click opens the form. Publishing triggers a separate submit event. |
| [post-form.js](../frontend/src/post-form.js) | `preventDefault()` keeps the page open. `savePost()` reads the text and waits for `createPost()`. |
| [api.js](../frontend/src/api.js) | Fetch sends JSON to `/api/posts`. The [Vite proxy](../frontend/vite.config.js) forwards it to Express. |
| [app.js](../backend/app.js) and [routes/posts.js](../backend/routes/posts.js) | Combine the `/api/posts` prefix with `router.post('/')`. JSON middleware fills `req.body`. |
| [validation.js](../backend/validation.js) and [database.js](../backend/database.js) | Check the text, create the record, insert it at the front of the array and save. Only then does the route send 201. |
| [feed.js](../frontend/src/feed.js) | `refreshFeed()` reads the saved list and profile. `renderPosts()` replaces the cards without reloading the document. |

**4. Check your understanding.** Set a browser breakpoint on `await createPost(data, draftKey)`. Publish a second note with spaces around the text. Inspect `data.content`, resume, then compare the response. Which function removed the spaces? Why would displaying the original form value show something different?

## Second pass · Update, delete and handle errors

| Try this | Observe | Explain |
| --- | --- | --- |
| Edit the caption on a photo post. | GET by ID, PATCH containing only `content`, then the refreshed feed. | Omitted fields survive a PATCH. Compare `createdAt` and `updatedAt`. |
| Click **Remove image** and save. | The PATCH explicitly sends `image: null`. | The [image picker](../frontend/src/image.js) distinguishes a removal from an untouched field. |
| Delete a post and confirm. | DELETE returns 204 and the next GET omits its ID. | Why does [request](../frontend/src/api.js) skip JSON parsing for 204? |
| Try posting spaces. | The server returns 400. The form stays open. | Follow the error from validation through [Express error handling](../backend/errors.js) to the form. |
| Edit in tab A, delete the same post in tab B, then save a changed caption in A. | PATCH returns 404. The stale card disappears. | Which side knows whether the record still exists? |
| Open **Edit profile** in two tabs. Save a new bio in A and a new name in B. | B sends only `name`. Reload to see both changes. | Find the comparison with the original values in [profile-form.js](../frontend/src/profile-form.js). |

All cards use the same profile. Each post stores an `authorId`, but this single-user feed never looks up multiple authors. A useful extension question is how to render two different authors without duplicating their profile data in every post.

## Take it further

- **Make one small change.** Add a live character counter next to the post text. Read the limit from `textarea.maxLength`. Check that the count is zero on a fresh draft, matches the original on edit and resets after Cancel. Keep server validation in place.
- **Inspect a failed request.** Read the three network failure tests in [browser.test.js](../tests/browser.test.js). Predict the stored post count when the request never arrives, when the 201 reply is lost, and when the next GET fails. Run `npm run test:e2e` to check. See the [retry contract](api.md#retrying-a-post).
- **Explore persistence.** Run `npm test`. Find the ten concurrent creates in [api.test.js](../tests/api.test.js). In [store.js](../backend/store.js), distinguish the queue that prevents lost updates from the rename that prevents a reader from seeing a partially written file.
- **Compare the two servers.** Stop dev, run `npm run build`, then `npm start`. Open [the build](http://127.0.0.1:3000). Express now serves both the built files and the API. Why does the same relative request still work?

To discard the whole exercise, confirm **Reset demo data**. This also removes any previous local edits. Reload other tabs before continuing.
