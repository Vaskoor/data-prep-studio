# Data Prep Studio

A browser-based data preparation workbench: upload a dataset, profile every
column, apply cleaning and transform steps, export the result. Next.js
App Router with Prisma-backed dataset storage.

## Workbench

- Upload, dataset list, column profiles, AI suggestions, cleaning, transform
  and export panels
- API routes for dataset CRUD, profile, clean, transform, export and
  AI-suggest

## Transform engine (this release)

- **Operations library** (`src/lib/dataprep/ops.ts`) — pure row transforms:
  trim/case changes, number casting with comma stripping, NA filling,
  substring replacement, rounding and duplicate dropping over composite keys
- **Profiling** (`src/lib/dataprep/profiling.ts`) — type inference (number,
  date, string), missingness, cardinality, numeric ranges and z-score outlier
  counts
- Vitest tests pinning the engine behavior

## Running

```bash
npm install
npm run db:push
npm run dev
```

## Tests

```bash
npx vitest run
```

## License

MIT — see [LICENSE](LICENSE).
