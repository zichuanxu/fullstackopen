# Full Stack Open, parts 0–5

Solutions to the exercises of [Full Stack Open](https://fullstackopen.com/en/).

| Directory | Exercises | Start | Test |
|---|---|---|---|
| `part0/` | 0.4–0.6 | open the Markdown files on GitHub | |
| `part1/courseinfo`, `unicafe`, `anecdotes` | 1.1–1.14 | `npm run dev` | |
| `part2/courseinfo` | 2.1–2.5 | `npm run dev` | |
| `part2/phonebook` | 2.6–2.17 | `npm run server` and `npm run dev` | |
| `part2/countries` | 2.18–2.20 | `npm run dev` | |
| `part3/phonebook-backend` | 3.1–3.22 | `npm run dev` | |
| `part4/bloglist` | 4.1–4.23 | `npm run dev` | `npm test` |
| `part5/bloglist-frontend` | 5.1–5.16, 5.24–5.27, 5.29–5.31 | `npm run dev` | `npm test` |
| `part5/bloglist-e2e` | 5.17–5.23, 5.28 | | `npx playwright install chromium`, then `npm test` |

Run `npm install` in a directory before using it. Node 22.22.2 or later in the 22 series, 24.15 or
later in the 24 series, or 26 and later is needed.

`part5/bloglist-e2e` starts `part4/bloglist` and `part5/bloglist-frontend` by itself, so those two
need `npm install` as well, and `part4/bloglist` needs its settings and database (see below).

**Phonebook live application (part 3):** https://fullstackopen-phonebook-dfra.onrender.com

The free plan sleeps when idle, so the first request can take
about a minute.

## Settings

`part2/countries`, `part3/phonebook-backend` and `part4/bloglist` need settings that are not in
version control. Each has an `.env.example` that says what to copy where.

The backends need MongoDB: either a MongoDB Atlas cluster or a local one, for example
`docker run -d --name fso-mongo -p 27017:27017 mongo`.

## Notes

- The phonebook frontend in `part2/phonebook` works with both json-server (part 2) and the part 3
  backend. Both use port 3001, so run one at a time.
- Exercises 5.24–5.31 replace parts of the earlier blog list UI: the page for a single blog
  replaced the show/hide button (5.7), and the page for a new blog replaced the form that opened
  above the list (5.5).
