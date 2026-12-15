# Kubestronaut Path: landing site

The landing site of the Kubestronaut Path, served at the root of https://kubestronaut.schoolofdevops.com.
It is a small Docusaurus site (3.10.1, the same version and theme colours as the course sites). It tells
visitors what the series is, lists the exams of the Kubestronaut and Golden Kubestronaut programs, and shows
the true state of each course. Each course is a separate site, built in its own repo and served under
`/<exam id>/` (`/cka/`, `/ckad/`, ...). This site only links to a course when the course is live.

This is an independent project of School of DevOps. It is not affiliated with, sponsored by or endorsed by the
Cloud Native Computing Foundation or The Linux Foundation.

## Run it

```bash
npm ci
npm start          # http://localhost:3000/
npm run build      # build, write robots.txt and llms.txt, then check the build
npm test           # tests of the deploy and serve scripts
```

`npm run build` fails when a page has no unique title and description, a canonical tag is not on the
production domain, JSON-LD does not parse or does not match the visible text, a link points at a course
that is not live, the build has a route at `/<exam id>/`, or `localhost`, `mailto:`, a private path or a
misspelling of the program names is in the output.

The site title and tagline are in one place: the top of `docusaurus.config.ts`.

## The data

| File | What it holds |
|---|---|
| `data/courses.json` | One line per course: exam id and name, type, length, questions, pass mark, status. The order is the order this series suggests. |
| `data/programs.json` | The two programs, their exams, the dated change, the source URL and the check date. |
| `data/curricula.json` | The topic areas and weights of each exam, with source URL and check date. |

These files are copies of public facts from the series configuration and the exam curricula. They hold
nothing private. If a figure is not confirmed, it is `null` and the site says so.

## How to mark a course live

Edit one line in `data/courses.json`: change `"status"` to `"live"`.

```json
{"id":"cka", ... "status":"live"}
```

Status values are `planned`, `in-build` and `live`. When a course is `live`:

- its card on `/courses/` and on the home page links to `/<id>/`;
- its exam page links to `/<id>/`;
- `robots.txt` lists `https://kubestronaut.schoolofdevops.com/<id>/sitemap.xml`;
- `llms.txt` lists it under "Live courses";
- the course list markup (JSON-LD) uses `Course` markup for it, and only for it.

Mark a course live only after its build is in the `<id>/` folder of `gh-pages`. To add a course, add one line
to `data/courses.json`, one entry to `data/curricula.json` and, if it counts for a program, add its id to
that program in `data/programs.json`.

## Routes and the reserved exam ids

Exam ids (`cka`, `ckad`, ...) belong to the course sites. This site never makes a route at `/<exam id>/`.
Exam pages are at `/exams/<id>/`. The other routes are `/`, `/courses/`, `/kubestronaut/`,
`/golden-kubestronaut/`, `/faq/`, `/about/`, `/licence/`. The build check fails if any folder named like an
exam id appears in the output, and `scripts/publish-landing.mjs` refuses to publish one.

## Search and AI search

Every page has its own title, description and canonical URL, Open Graph and Twitter tags, and a text-only
share image (`static/img/share.png`, made from `design/share.html`). `npm run build` writes `sitemap.xml`
(Docusaurus), `robots.txt` (all crawlers allowed), `llms.txt` and `llms-full.txt` (from the data files).
JSON-LD: `Organization`, `WebSite`, `BreadcrumbList`, `FAQPage` (on `/faq/`) and an `ItemList` of courses. The
questions and answers are in `src/lib/faq.ts`, which feeds both the visible text and the markup.

## How deploy works

`.github/workflows/deploy.yml` runs on every push to `main` and by hand. It installs, tests, builds, and then
runs `scripts/publish-to-branch.sh`, which publishes the build to the root of the `gh-pages` branch with
the repo's own `GITHUB_TOKEN` (`contents: write`). Only `actions/checkout` and `actions/setup-node` are used,
plus plain git. GitHub Pages serves `gh-pages` at the custom domain. The build includes `CNAME` and `.nojekyll`.

### How deploy keeps the course folders

1. The landing owns only the files listed in `.landing-manifest.json` at the root of `gh-pages`. The previous
   run wrote it. A new run deletes exactly those files and nothing else, so stale landing files go away.
2. Before it copies anything, `scripts/publish-landing.mjs` refuses to run if the build holds a top-level
   name that is a folder in `gh-pages` that the landing does not own, or that is a course id in
   `data/courses.json`. A course folder is never listed in the manifest, so it is never deleted or overwritten.
3. The push is a normal fast-forward push. If a course repo pushed at the same moment, the script clones
   again and repeats, up to five times. It never force-pushes.

Tests: `npm test` runs this logic against a fake `gh-pages` that has a `cka/` folder
(`test/publish-landing.test.mjs`, and `test/publish-to-branch.test.mjs` with a local bare repo).

The first deploy has no manifest, so it deletes nothing. Do the first one on an empty or fresh `gh-pages`.
Turn on GitHub Pages (source: the `gh-pages` branch) and set the DNS record yourself.

## How course sites land in their folders

Each course repo builds its site with `baseUrl: '/<id>/'` and `url: 'https://kubestronaut.schoolofdevops.com'`,
and pushes the build to the folder `<id>/` of the same `gh-pages` branch. A course deploy must replace only its
own folder and must leave `CNAME`, `.nojekyll`, `.landing-manifest.json` and every other folder alone. The
landing and the courses never write the same files.

## See the whole domain locally

```bash
npm run build
node scripts/serve-all.mjs --course cka=/path/to/603-cka/site/build --course ckad=/path/to/ckad/site/build
# landing at http://127.0.0.1:8080/, CKA at http://127.0.0.1:8080/cka/
```

Options: `--port 8080`, `--landing build`. Unknown paths get the landing `404.html`, which sends the
visitor to the course catalogue.

## Licence

Site text: CC BY-NC-SA 4.0. Site code: MIT. See `LICENSE`.
