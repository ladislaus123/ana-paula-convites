# RSVP — Confirmação de Presença

A tiny single-event RSVP website. Everyone gets the same link. A guest opens
it, types their full name and phone number, and confirms (or declines). Only
people already on the guest list can respond — the public form never creates
contacts.

Frontend and backend are both TypeScript in this one repo, served by a single
Node.js/Express process. Data lives in a local SQLite file. The frontend calls
relative URLs such as `/api/rsvp`.

## Stack

- **Express** — serves the compiled frontend and the API from one process.
- **better-sqlite3** — SQLite storage (`rsvp.db` at the repo root).
- **libphonenumber-js** — parses phone numbers (Brazil by default).
- **esbuild** — bundles the vanilla-TS frontend; **tsc** compiles the backend.

## Commands

```bash
npm install     # install dependencies
npm run build   # compile backend (-> dist/) and bundle frontend (-> public/app.js)
npm run db:init # create the `contacts` table (safe to run repeatedly)
npm run db:seed # add fictional test contacts (preserves existing responses)
npm start       # run the production server (default http://localhost:3000)
```

Set the port with `PORT` (e.g. `PORT=8080 npm start`) and the database file
with `DB_PATH` if needed.

`npm run db:init` and `npm run db:seed` run the compiled scripts, so run
`npm run build` first.

### Quick start

```bash
npm install
npm run build
npm run db:init
npm run db:seed
npm start
```

Then open http://localhost:3000. Seeded test guests (name / phone):

| Name                    | Phone to type        |
| ----------------------- | -------------------- |
| Mariana Oliveira Souza  | `(11) 98765-4321`    |
| João Pedro Almeida      | `(21) 99123-4567`    |
| Carla Regina Nunes      | `(31) 98888-7777`    |
| Rafael dos Santos Lima  | `(41) 99666-5555`    |
| Beatriz Fernandes Costa | `(11) 95555-4444`    |

The phone may be typed with or without the `+55` country code and with or
without punctuation; a local number is assumed to be Brazilian. The name match
ignores case, accents, repeated spaces and surrounding whitespace, but the full
name must match.

## The `contacts` table

One application table, with the status values enforced in the database by a
`CHECK` constraint:

| Column      | Definition                                                            |
| ----------- | --------------------------------------------------------------------- |
| `id`        | `INTEGER PRIMARY KEY`                                                  |
| `name`      | `TEXT NOT NULL` — guest's full name                                   |
| `phoneE164` | `TEXT NOT NULL UNIQUE` — phone in E.164 format (e.g. `+5511987654321`) |
| `status`    | `TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','denied'))` |

`pending` is the initial state; the public form only ever sets `accepted` or
`denied`.

## Adding real contacts

Each guest needs their own phone number. Two options:

1. **Edit the seed list** in `src/scripts/seed.ts` (`SEED_CONTACTS`), using
   E.164 phone numbers, then `npm run build && npm run db:seed`. Re-seeding
   only inserts new phone numbers and never overwrites an existing guest's
   RSVP status.
2. **Insert directly** with SQL:

   ```bash
   sqlite3 rsvp.db "INSERT INTO contacts (name, phoneE164) VALUES ('Fulano de Tal', '+5511999998888');"
   ```

   The `status` defaults to `pending`.

## Editing the event details

Edit `src/config.ts` — the event `title`, `date`, `time`, `location`, and the
`defaultCountry` used when a guest omits the country code all live there. Run
`npm run build` and restart the server for the changes to take effect. The
details are shown on the page via the public `GET /api/event` endpoint.

## API

`POST /api/rsvp` with JSON body `{ "name", "phone", "status" }` where `status`
is `"accepted"` or `"denied"`.

- The phone is parsed to E.164 (Brazil assumed when no country code), then the
  contact is looked up by `phoneE164` and the submitted name is compared to the
  stored name (case/accents/spacing ignored; full name required).
- On a full match, **only** the status is updated. Contacts are never created
  from the form and no contact id is ever accepted from the browser.
- Repeating or changing an answer succeeds without creating duplicates.
- A name/phone pair that doesn't match a single contact leaves the database
  unchanged and returns the same "not found" message whether the name or the
  phone was wrong.

The guest list stays on the server: there is no endpoint that lists contacts,
and the list is not included in the frontend assets.

## Project layout

```
src/
  config.ts            # editable event details + default country
  server/
    index.ts           # Express app: serves frontend + API, one process
    db.ts              # SQLite connection + schema (CHECK constraint)
    matching.ts        # phone -> E.164, name normalization
    rsvp.ts            # POST /api/rsvp handler
  client/
    main.ts            # frontend logic (bundled to public/app.js)
  scripts/
    initDb.ts          # `npm run db:init`
    seed.ts            # `npm run db:seed`
public/
  index.html           # invitation page (pt-BR)
  styles.css
  app.js               # generated by the build (git-ignored)
```
