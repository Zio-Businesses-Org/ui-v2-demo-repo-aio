# UI Projects

Static UI projects for Zio Businesses, served with GitHub Pages from `main` / root. No build step.

One project, one folder, one link. The root `index.html` shows one block per project with two buttons: **View UI** opens the project's main UI and **More Details** opens the project's own `index.html`, which links every page and section. Every UI page has a floating **All projects** button that returns to the root index.

| Folder | Project | UIs |
| --- | --- | --- |
| `kasse/` | Kasse | `landing/` (marketing site), `dashboard/` (trading app) |
| `tag-ai/` | TAG AI | `hey-tag/` (Hey TAG UI) |
| `zio-website/` | Zio Website | `mockup/` (company website) |

Each project folder holds a `project.json` (its UIs, pages and sections) and an `index.html` details page. Each UI folder is self-contained, with its own `assets/` and a `thumbnail.png`. `projects.json` at the root lists the projects. Shared brand files (Zio logo, favicon) live in `assets/`.

Pages converted from Claude design canvases are rendered in the browser by `assets/dc-preact.js` in each UI folder, on top of a vendored copy of [Preact](https://preactjs.com) (MIT, see `assets/vendor/LICENSE-preact`).
