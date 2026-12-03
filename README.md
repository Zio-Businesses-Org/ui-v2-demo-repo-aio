# UI Projects

Static UI projects served with GitHub Pages from `main` / root. No build step.

The root `index.html` is a searchable directory of every project, page and section, built from `projects.json`.

| Folder | Project |
| --- | --- |
| `kasse/landing/` | Kasse Landing Page (13 pages) |
| `kasse/dashboard/` | Kasse Dashboard (16 interactive app screens, sample data) |
| `kasse/brand/` | Kasse Brand Guidelines |

Projects are grouped by product (`kasse/…`). Each project folder is self-contained, with its own `assets/`.

The Kasse Dashboard pages are rendered in the browser by `kasse/dashboard/assets/dc-preact.js` on top of a vendored copy of [Preact](https://preactjs.com) (MIT, see `assets/vendor/LICENSE-preact`).

## Adding a project

1. Create a folder (for example `kasse/new-thing/`) with its own `index.html` and an `assets/` folder.
2. Add a `thumbnail.png` (16:9 screenshot) to the folder.
3. Add an entry to `projects.json` with `folder`, `title`, `description`, `tag`, `color` and `pages` (each page: `file`, `title`, `desc`, optional `sections` as `[id, label]` pairs).
