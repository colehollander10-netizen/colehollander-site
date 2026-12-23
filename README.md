# colehollander.com

The source for [colehollander.com](https://colehollander.com). Next.js on Vercel, Tailwind, shadcn/ui, Geist. Pages are prerendered; the homepage revalidates about every 10 minutes so the Boise weather line stays current. The bookshelf intake is the one server route. Deploys use Node.js 24.x (`engines.node` in `package.json`).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm test       # unit tests (Vitest)
pnpm lint
```

Content lives in `src/app/page.tsx`. The Order Desk mark in `public/` comes from orderdesk.com; the Boise State B is the official mark from boisestate.edu. The GitHub hover card uses [GitHub Activity](https://rareui.com/components) from [Rare UI](https://rareui.com) (MIT + Commons Clause + Attribution), in `src/components/ui/github-activity.tsx`.

## Homepage

A muted line under the name shows the live temperature and conditions in Boise, from [Open-Meteo](https://open-meteo.com/), cached for about 10 minutes. Snow falls behind the page all winter (December through February), and whenever it is snowing in Boise; the rest of the year, rain in Boise shows as a light rain streak field. Both pause when the tab is hidden, and neither is shown when the visitor prefers reduced motion. `?snow=1` and `?rain=1` force each effect on, for previews. The logic lives in `src/lib/weather.ts`.

Link previews and search: each page's title and description fill its own preview (`src/app/layout.tsx`), the homepage carries schema.org Person data, and `sitemap.ts` and `robots.ts` list the two pages. `not-found.tsx` is the 404 page.

From December 1 through New Year's Day the site is decorated: string lights along the top of every page, a Santa hat on the portrait (`src/components/holiday.tsx`), and a hat and a wrapped gift for Otto. The dates live in `src/lib/season.ts` and are read in the visitor's browser, so the decorations come down on their own.

Every page ends with a footer (`src/components/site-footer.tsx`) holding a Snow button. It turns the snowfall off or on (on every page) until the tab closes, so each winter visit starts with snow (`src/lib/snow-choice.ts`). The site has one light theme, whatever the visitor's system setting.

The Boise State mark in `public/boise-state-mark.png` is the official B from [boisestate.edu](https://www.boisestate.edu/) (`/wp-content/themes/core/img/theme/logos/boisestate-b-logo.svg`). Hovering or tapping the name (a button, with a dotted underline to set it apart from links) bursts the official Bronco head from `public/bronco-head.png`.

## Bookshelf

`/books` shows two shelves: Reading now and Finished, each newest first (by start date and finish date; undated books follow, most recently added first). Finished always shows every finished book. Want-to-read books stay in the list and can still be added through the intake, but they are not on the page. Each shelf is one row of the [Bookshelf](https://www.akoder.xyz/components/bookshelf) component by Aditya Ojha (`src/components/ui/bookshelf.tsx`, its CSS module, and `src/lib/motion.ts`, installed from the `@akoder/bookshelf` shadcn registry item): a spine lifts on hover, a click opens the flat cover, and a long row scrolls sideways. The homepage links to it from a strip of the Reading now spines that names the first two books; that strip refreshes when the homepage revalidates. Following a link between the two pages, each strip spine grows into the same book on the shelf and back (React `<ViewTransition>`, styled in `globals.css`; off for reduced motion, and browsers without view transitions just change pages). The books page has a back link to the homepage.

**Art.** The component needs a cover and a spine image for every book. The cover is the cached catalog cover; a book with none gets a cover drawn in its cloth color. Spines are always drawn: `/api/book-art/spine` returns an SVG from the book's color (sampled from its cover), title, and author's last name, 30 to 44px wide (by page count) and 230 to 270px tall (by title), so a book added through the intake has a spine with no extra step. `/api/book-art/cover` draws the coverless fronts. The query string holds everything drawn, so the responses are cached for good. `src/lib/books/shelf.ts` turns a book into what the component takes, and `src/lib/books/cover-size.ts` reads each cached cover's pixel size so an opened book keeps its proportions.

**Data.** With `BOOKS_DATABASE_URL` set, the shelf reads the database. Without it (local builds, previews), it reads `src/data/books/shelf.json`, so a build needs no network or credentials. That file is the starting list: `src/data/books/seed.json` (the old reading tracker, oldest first, then the four photographed books, which are the newest) resolved against Open Library by `pnpm books:seed`, which also writes the covers to `public/books/covers/` and prints which books matched. Later edits to `shelf.json` (the books added since 2026-12-03, and the covers for three books Open Library has none for, taken from the publishers' and retailers' images by ISBN) are made by hand, so running the seed again would undo them. The tracker had no reading dates, so seeded books have none, and the list's order (as IDs) decides which come first on each shelf.

**Database.** [libSQL](https://docs.turso.tech/sdk/ts/reference): Turso in production, or a local SQLite file. `src/lib/books/store.ts` creates the `books` and `intake_log` tables on first use. Another database plugs in by implementing the `BookStore` interface there. To fill a new database with the starting list, run `pnpm books import`.

**Intake.** A bot sends a photo of a cover to `POST /api/intake`. The vision model reads the title, author, and any ISBN; Open Library (then Google Books) supplies the official title, authors, year, pages, ISBN, and cover. A book is written only when the cover was read with confidence of at least 0.8, the best match's title similarity is at least 0.85 with a matching author last name, and it beats the next different book by a clear margin (or its ISBN matched). Otherwise nothing is written and the reply lists up to three candidates. The same book is never added twice (matched by catalog ID, then ISBN). Every request is logged in `intake_log`.

```bash
# A photo, with an optional caption: "started"/"reading", "finished"/"done", "to read".
# No status word means Reading now for a new book, and no change for one already on the shelf.
curl -X POST https://colehollander.com/api/intake \
  -H "Authorization: Bearer $INTAKE_TOKEN" \
  -F image=@cover.jpg -F caption="finished"

# Or by URL
curl -X POST https://colehollander.com/api/intake \
  -H "Authorization: Bearer $INTAKE_TOKEN" -H "Content-Type: application/json" \
  -d '{"image_url": "https://…/cover.jpg", "caption": "started"}'
```

The reply is JSON with a `status` and a `message` to show Cole:

- `added`, `updated` (e.g. "finished" moved a book from Reading now), or `duplicate`, with the `book`.
- `needs_choice`: the checks failed. `message` lists the candidates. Send Cole's reply back with the `intake_id`: `{"intake_id": 12, "choice": 2}` or `{"intake_id": 12, "choice": "none"}`.
- `no_match` or `error` (502): nothing was written.

Vercel limits request bodies to 4.5 MB, so the bot should send large photos by `image_url`.

**Fixing a record.** `pnpm books list`, `pnpm books set <id> status=finished finish_date=2026-10-12 rating=4`, `pnpm books delete <id>`, `pnpm books log`. These use the same database variables.

### Environment variables

| Variable | Needed for | |
| --- | --- | --- |
| `INTAKE_TOKEN` | intake | Shared secret the bot sends as `Authorization: Bearer …`. Intake is off without it. |
| `BOOKS_DATABASE_URL` | intake, shelf | `libsql://….turso.io`, or `file:books.db` locally. Intake is off and the shelf reads `shelf.json` without it. |
| `BOOKS_DATABASE_AUTH_TOKEN` | Turso | The database's auth token. |
| `ANTHROPIC_API_KEY` | intake | For the vision model. |
| `VISION_PROVIDER` | optional | Which cover reader to use. `anthropic` (the default) is the one built in. |
| `VISION_MODEL` | optional | Defaults to `claude-opus-5-5`. |
| `BLOB_READ_WRITE_TOKEN` | optional | Vercel Blob. When set, covers and intake photos are cached there; otherwise the shelf links to the catalog's cover and the log keeps a photo hash. |
| `GOOGLE_BOOKS_API_KEY` | optional | Raises Google Books' anonymous quota. |
