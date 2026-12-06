# Ansh Parmar Portfolio

Live site: https://www.anshparmar.space

Personal AI/ML portfolio website built with React, TypeScript, Vite, Three.js,
and Vercel serverless functions.

## Design notes

- **Background:** `src/three/Background/LiquidField.tsx` is a full-screen liquid shader that reacts to the
  cursor and scroll. Tuning values live in `src/three/Background/config.ts`. `GalaxyField.tsx` and
  `WaveField.tsx` are alternates; swap the lazy import in `src/components/MainContainer.tsx` to try them.
- **Tech stack:** `src/components/TechStack.tsx` is a 3D skill globe (edit the `SKILLS` list at the top).
  The earlier physics version is kept as `TechStackPhysics.tsx`.
- **Loader:** `src/components/Loading.tsx` waits for real page readiness, with a minimum display time.
- **Highlights:** wrap text in `<Hl>` or use `highlight(text, [phrases])` from `highlightText.tsx`.
- **Motion:** the background, globe and loader respect `prefers-reduced-motion`.

## Scripts

- `npm run dev` starts the local Vite server.
- `npm run build` type-checks and builds the production bundle.
- `npm run lint` runs ESLint across the project.
- `npm run preview` previews the production build locally.

## Local setup

Use Node.js 20, install dependencies with `npm install`, then run `npm run dev`.

## Notes

The contact form posts to `/api/contact` and expects `RESEND_API_KEY` to be
configured in the deployment environment.

For local contact-form testing, add `RESEND_API_KEY` to your Vercel environment;
never commit the key to this repository.

## Project structure

- `src/components/` page sections (Landing, About, Work, Experience, TechStack, Contact, Loading)
- `src/three/Background/` the full-screen WebGL backgrounds and their config
- `api/contact.ts` serverless contact-form endpoint (Resend)
- `public/` static assets, favicon set, sitemap and robots

## Quality checks

Run `npm run lint` before a change and `npm run build` before deployment.

CI (`.github/workflows/ci.yml`) runs lint and a production build on every push and pull request.
