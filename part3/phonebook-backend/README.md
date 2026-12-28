# Phonebook backend

Full Stack Open, part 3. The backend also serves the production build of the
[phonebook frontend](../../part2/phonebook) from `dist`.

**Live application:** not deployed yet (add the URL here)

## Run locally

```bash
npm install
cp .env.example .env   # then set MONGODB_URI
npm run dev            # http://localhost:3001
```

`npm run build:ui` rebuilds the frontend into `dist` (run `npm install` in `part2/phonebook` first). The `dist` directory is committed on purpose,
because the deployed application needs it.

## Command-line tool

Uses `MONGODB_URI` from `.env`, with the password given on the command line.

```bash
node mongo.js <password>                       # list all entries
node mongo.js <password> "Arto Vihavainen" 045-1232456   # add an entry
```

## Deploy to Render

1. Create a Web Service from the GitHub repository, with this directory as the root directory.
2. Build command: `npm install`. Start command: `npm start`.
3. Add the environment variable `MONGODB_URI` with the Atlas connection string.
4. In Atlas, allow network access from Render.
