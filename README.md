# Fullstack Workshop

Consolidate earlier teaching examples into one locally runnable JavaScript and Express application. The main exercise follows a post from a browser form through a REST API and back to the feed.

## Migration plan

This repository contains the initial brief. Implementation and verification are pending.

Keep the existing vanilla JavaScript and Express teaching focus. Limit the migration to consolidation, dependency upgrades, bug fixes and documentation.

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
