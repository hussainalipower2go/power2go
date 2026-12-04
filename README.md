# ATMOCE recreation (Next.js)

## Run locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
```

## Deploy to Vercel

Import the repository into Vercel or run `npx vercel` from the project root. Vercel detects Next.js automatically and uses `npm run build`; no `vercel.json` or custom output directory is required.

The app uses Next.js's native build output so Vercel can provide its built-in image optimization and deployment features. Application code is in `app/` (`.tsx` and `.ts`), with styling in `app/globals.css`.
